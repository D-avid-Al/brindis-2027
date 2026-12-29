/** Mobile browsers and in-app webviews frequently mishandle OAuth popup windows. */
export function preferGoogleRedirect(userAgent:string,touchPoints=0){
  return /Android|iPhone|iPad|iPod|Mobile|CriOS|FxiOS|WebView|Instagram|FBAN|FBAV|WhatsApp/i.test(userAgent)||(/Macintosh/i.test(userAgent)&&touchPoints>1);
}
