// Deploy as a Web App, execute as owner. Script property BRINDIS_MAIL_RELAY_SECRET
// must match the Vercel secret. Only MailApp, not GmailApp, is used.
const LOGIN_TEMPLATE = "<!doctype html>\n<html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"color-scheme\" content=\"light dark\"><title>Tu acceso a 2027</title></head>\n<body style=\"margin:0;padding:0;background-color:#eae3ef;font-family:Arial,Helvetica,sans-serif;color:#fff5e3;-webkit-text-size-adjust:100%;\">\n<div style=\"display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;\">Tu enlace personal para entrar a Deseos 2027.</div>\n<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" bgcolor=\"#eae3ef\"><tr><td align=\"center\" style=\"padding:30px 12px;\">\n<!--[if mso]><table role=\"presentation\" width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\"><tr><td><![endif]-->\n<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" width=\"100%\" bgcolor=\"#1f102e\" style=\"max-width:600px;border-radius:18px;overflow:hidden;border:1px solid #3d2454;\">\n<tr><td bgcolor=\"#1b0c29\" style=\"padding:0;\"><img src=\"{{IMAGE_URL}}\" width=\"600\" alt=\"Buenos Aires bajo estrellas y fuegos artificiales verdes y violetas que forman TELUS Digital\" style=\"display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;\"></td></tr>\n<tr><td bgcolor=\"#271637\" align=\"center\" style=\"padding:36px 30px 34px;\">\n<p style=\"font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#e6ca91;margin:0 0 12px;\">BUENOS AIRES · 2027</p>\n<h1 style=\"font-size:34px;line-height:1.15;font-weight:400;font-family:Georgia,'Times New Roman',serif;color:#fff7e9;margin:0 0 20px;\">Un nuevo año.</h1>\n<p style=\"font-size:16px;line-height:1.6;color:#e8daef;margin:0 0 27px;max-width:420px;\">Tu acceso está listo. Entrá a Deseos 2027, compartí lo que te gustaría lograr y descubrí qué queremos construir juntos.</p>\n<table role=\"presentation\" border=\"0\" cellspacing=\"0\" cellpadding=\"0\"><tr><td bgcolor=\"#ecce94\" align=\"center\" style=\"border-radius:9px;\"><a href=\"{{LOGIN_URL}}\" style=\"display:inline-block;border-radius:9px;padding:16px 34px;color:#2b1739;background-color:#ecce94;text-decoration:none;font-size:16px;font-weight:bold;line-height:1.2;\" target=\"_blank\">Ingresar a Deseos 2027&nbsp; →</a></td></tr></table>\n</td></tr>\n<tr><td align=\"center\" bgcolor=\"#1b0c29\" style=\"padding:22px 28px 26px;border-top:1px solid #3d2454;\">\n<p style=\"margin:0;font-size:12px;line-height:1.65;color:#c5b5d2;\">Si no solicitaste este acceso, podés ignorar este correo.</p>\n<p style=\"margin:9px 0 0;font-size:12px;color:#e6ca91;\">Que el 2027 nos encuentre creciendo juntos.</p>\n</td></tr></table>\n<!--[if mso]></td></tr></table><![endif]-->\n</td></tr></table>\n</body></html>\r\n";
const IMAGE_URL = "https://brindis-2027-five.vercel.app/email/brindis-telus-fuegos.gif";
const HOUR24=86400000;
function result_(ok) {return ContentService.createTextOutput(JSON.stringify({ok:ok})).setMimeType(ContentService.MimeType.JSON);}
function hex_(bytes){return bytes.map(function(b){return ("0"+((b+256)%256).toString(16)).slice(-2);}).join("");}
function equals_(a,b){if(a.length!==b.length)return false;var d=0;for(var i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
function escapeHtml_(value){return value.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function doPost(e){
  try{
    var raw=e&&e.postData&&e.postData.contents;
    if(typeof raw!=="string"||raw.length>4096)return result_(false);
    var data=JSON.parse(raw);
    if(!data||Object.keys(data).sort().join(",")!=="email,link,nonce,signature,ts")return result_(false);
    var now=Date.now(),props=PropertiesService.getScriptProperties(),secret=props.getProperty("BRINDIS_MAIL_RELAY_SECRET");
    if(!secret||secret.length<32||!Number.isSafeInteger(data.ts)||Math.abs(now-data.ts)>120000||
      typeof data.nonce!=="string"||!/^[-a-f0-9]{36}$/i.test(data.nonce)||
      typeof data.signature!=="string"||!/^[a-f0-9]{64}$/.test(data.signature)||
      typeof data.email!=="string"||data.email.length>254||!/^[^\s@,;<>]+@[a-z0-9.-]+\.[a-z0-9]+$/i.test(data.email)||
      typeof data.link!=="string"||!/^https:\/\/brindis-2027-five\.vercel\.app\/\?brindis-login=1&mode=signIn&apiKey=[\w-]+&oobCode=[\w-]{10,1024}$/.test(data.link))return result_(false);
    var calculated=hex_(Utilities.computeHmacSha256Signature(JSON.stringify([data.ts,data.nonce,data.email,data.link]),secret,Utilities.Charset.UTF_8));
    if(!equals_(calculated,data.signature))return result_(false);
    var lock=LockService.getScriptLock();
    if(!lock.tryLock(5000))return result_(false);
    try{
      // Never keep addresses or links. A rolling quota and nonce replay protection survive invocations.
      var seen=JSON.parse(props.getProperty("BRINDIS_MAIL_ATTEMPTS")||"[]").filter(function(row){return row[1]>now-HOUR24;});
      if(seen.length>=70||seen.some(function(row){return row[0]===data.nonce;})||MailApp.getRemainingDailyQuota()<1)return result_(false);
      seen.push([data.nonce,now]);
      props.setProperty("BRINDIS_MAIL_ATTEMPTS",JSON.stringify(seen));
    }finally{lock.releaseLock();}
    var html=LOGIN_TEMPLATE.replace(/\{\{IMAGE_URL\}\}/g,IMAGE_URL).replace(/\{\{LOGIN_URL\}\}/g,escapeHtml_(data.link));
    MailApp.sendEmail({to:data.email,subject:"Tu acceso a 2027 | TELUS Digital",body:"Ingresá a Deseos 2027: "+data.link+"\nSi no solicitaste este acceso, ignorá este correo.",htmlBody:html,name:"TELUS Digital · 2027"});
    return result_(true);
  }catch(_){return result_(false);}
}
