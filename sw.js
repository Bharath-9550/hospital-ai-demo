// The inbox doorbell (Nov 29, 2026): a push-only service worker.
//
// It deliberately has NO fetch handler and caches nothing. The patient
// app is a single file that must keep loading exactly as before; this
// worker exists only to receive Web Push and to open the app when a
// notification is tapped. Payloads are generic by design (hospital
// name plus a "new message" line); no medical detail ever appears on
// a lock screen. The real message waits inside the app, behind
// sign-in.
self.addEventListener('push', function (event) {
  var data = {
    title: 'Your clinic',
    body: 'You have a new message. Open the app to read it.',
    url: 'patient-app-login.html'
  };
  try {
    if (event.data) {
      var parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        if (parsed.title) data.title = parsed.title;
        if (parsed.body) data.body = parsed.body;
        if (parsed.url) data.url = parsed.url;
      }
    }
  } catch (e) { /* a malformed payload still rings, generically */ }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { url: data.url }
    })
  );
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || 'patient-app-login.html';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf('patient-app-login') >= 0 && 'focus' in list[i]) {
          return list[i].focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
