import { authenticate, getSessionToken, sessionCookie } from "../../_lib/auth.js";
import { errorResponse, json } from "../../_lib/http.js";
import { ensureStaffProfile } from "../../_lib/platform.js";

export async function onRequestGet({ request, env }) {
  try {
    // Public pages can probe for a session without treating a first visit as an auth failure.
    if (new URL(request.url).searchParams.get("optional") === "1" && !getSessionToken(request)) {
      return json({ editor: null });
    }
    const editor = await authenticate(request, env);
    const platformRole = await ensureStaffProfile(env.DB, editor);
    return json(
      {
        editor: {
          email: editor.email,
          role: editor.role,
          displayName: editor.displayName,
          deviceName: editor.deviceName,
          platform: editor.platform,
          platformRole,
        },
      },
      200,
      { "Set-Cookie": sessionCookie(editor.sessionToken) },
    );
  } catch (error) {
    return errorResponse(error);
  }
}
