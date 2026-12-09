/**
 * OWN API — initial D1-backed public read API.
 * Private fields and write endpoints are deliberately not exposed until owner
 * authentication and authorization are implemented.
 */

const CORS_HEADERS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: CORS_HEADERS });
}

function notFound() {
  return json({ ok: false, error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "GET") {
      return json({ ok: false, error: "Method not allowed" }, 405);
    }

    if (!env.DB) {
      return json({ ok: false, error: "D1 binding DB is missing" }, 503);
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\\/+$/, "") || "/";

    try {
      if (path === "/" || path === "/api/health") {
        await env.DB.prepare("SELECT 1 AS connected").first();
        return json({
          ok: true,
          service: "OWN API",
          database: "connected",
          version: "0.1.0"
        });
      }

      if (path === "/api/public/summary") {
        const [people, groups, connections] = await Promise.all([
          env.DB.prepare("SELECT COUNT(*) AS total FROM people WHERE is_public = 1").first(),
          env.DB.prepare("SELECT COUNT(*) AS total FROM groups WHERE is_public = 1").first(),
          env.DB.prepare(`SELECT COUNT(*) AS total
            FROM connections c
            INNER JOIN people s ON s.id = c.source_person_id AND s.is_public = 1
            INNER JOIN people t ON t.id = c.target_person_id AND t.is_public = 1
            WHERE c.is_public = 1`).first()
        ]);

        return json({
          ok: true,
          summary: {
            people: people?.total ?? 0,
            groups: groups?.total ?? 0,
            connections: connections?.total ?? 0
          }
        });
      }

      if (path === "/api/public/people") {
        const result = await env.DB.prepare(`SELECT
            p.id, p.display_name, p.role, p.group_id, p.avatar_url,
            p.status, p.relationship_type, p.bio_public, p.created_at,
            g.name AS group_name
          FROM people p
          LEFT JOIN groups g ON g.id = p.group_id AND g.is_public = 1
          WHERE p.is_public = 1
          ORDER BY p.display_name COLLATE NOCASE
          LIMIT 200`).all();

        return json({ ok: true, people: result.results ?? [] });
      }

      if (path === "/api/public/groups") {
        const result = await env.DB.prepare(`SELECT
            g.id, g.name, g.description, g.color,
            COUNT(p.id) AS people_count
          FROM groups g
          LEFT JOIN people p ON p.group_id = g.id AND p.is_public = 1
          WHERE g.is_public = 1
          GROUP BY g.id
          ORDER BY g.name COLLATE NOCASE
          LIMIT 100`).all();

        return json({ ok: true, groups: result.results ?? [] });
      }

      if (path === "/api/public/network") {
        const [nodes, edges] = await Promise.all([
          env.DB.prepare(`SELECT p.id, p.display_name, p.role, p.group_id,
              p.avatar_url, p.status, p.relationship_type, p.bio_public
            FROM people p
            WHERE p.is_public = 1
            ORDER BY p.display_name COLLATE NOCASE
            LIMIT 200`).all(),
          env.DB.prepare(`SELECT c.id, c.source_person_id, c.target_person_id,
              c.label, c.strength
            FROM connections c
            INNER JOIN people s ON s.id = c.source_person_id AND s.is_public = 1
            INNER JOIN people t ON t.id = c.target_person_id AND t.is_public = 1
            WHERE c.is_public = 1
            LIMIT 500`).all()
        ]);

        return json({
          ok: true,
          nodes: nodes.results ?? [],
          edges: edges.results ?? []
        });
      }

      if (path === "/api/public/activity") {
        const result = await env.DB.prepare(`SELECT
            id, actor_label, action, target_type, target_id, details, created_at
          FROM activity_log
          WHERE is_public = 1
          ORDER BY created_at DESC
          LIMIT 50`).all();

        return json({ ok: true, activities: result.results ?? [] });
      }

      return notFound();
    } catch (error) {
      // Do not leak SQL, schema, or secret details to public callers.
      return json({ ok: false, error: "Internal database error" }, 500);
    }
  }
};
