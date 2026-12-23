export function headers(path){
 const bridge=path==='/bridge.html'
 return {'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':bridge?
 "default-src 'none'; script-src 'self' blob: 'wasm-unsafe-eval'; connect-src blob:; worker-src blob:; frame-ancestors 'self'; base-uri 'none'":
 "default-src 'self'; script-src 'self' https://apis.google.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' https://*.firebaseapp.com https://accounts.google.com; connect-src 'self' https://*.googleapis.com https://*.firebaseapp.com; base-uri 'none'; object-src 'none'; frame-ancestors 'none'"}
}
