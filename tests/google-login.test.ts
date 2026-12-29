import {test} from "node:test";
import assert from "node:assert/strict";
import {preferGoogleRedirect} from "../lib/google-login.ts";
test("Google móvil usa redirección y escritorio conserva popup",()=>{
 assert.equal(preferGoogleRedirect("Mozilla/5.0 (Linux; Android 15) Chrome/130.0 Mobile Safari/537.36"),true);
 assert.equal(preferGoogleRedirect("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari"),true);
 assert.equal(preferGoogleRedirect("Mozilla/5.0 (Macintosh; Intel Mac OS X) Safari",5),true);
 assert.equal(preferGoogleRedirect("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0",0),false);
 assert.equal(preferGoogleRedirect("Mozilla/5.0 WhatsApp"),true);
});
