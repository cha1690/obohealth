// Clinic hours, in India time (Asia/Kolkata). Edit only this block.
// If you change the hours, also update the hours text on the contact and service pages
// and "openingHoursSpecification" in the home pages.
var OBO_CLINIC = {
  // day of week: 0 = Sunday ... 6 = Saturday. Times are 24-hour "HH:MM".
  sessions: {
    1: ['12:00', '16:00'],
    2: ['12:00', '16:00'],
    3: ['12:00', '16:00'],
    6: ['16:00', '18:00']
  },
  // Holidays and other closed days, as "YYYY-MM-DD". Example: ['2027-01-26']
  closedDates: []
};

(function () {
  var TEXT = {
    en: { next: 'Next clinic', note: 'Clinic hours, not a confirmed slot',
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
    hi: { next: 'अगला क्लिनिक', note: 'यह क्लिनिक का समय है, पक्की अपॉइंटमेंट नहीं',
      days: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] },
    mr: { next: 'पुढील क्लिनिक', note: 'ही क्लिनिकची वेळ आहे, निश्चित अपॉइंटमेंट नाही',
      days: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'] }
  };

  function minutes(t) { var p = t.split(':'); return Number(p[0]) * 60 + Number(p[1]); }

  function clock(t) {
    var p = t.split(':'), h = Number(p[0]) % 12 || 12;
    return p[1] === '00' ? String(h) : h + ':' + p[1];
  }

  function hours(s, lang) {
    var start = minutes(s[0]), end = minutes(s[1]);
    var range = clock(s[0]) + '–' + clock(s[1]);
    if (lang === 'hi') return (start < 720 ? 'सुबह ' : start < 960 ? 'दोपहर ' : 'शाम ') + range + ' बजे';
    if (lang === 'mr') return (start < 720 ? 'सकाळी ' : start < 960 ? 'दुपारी ' : 'संध्याकाळी ') + range;
    var ap = function (m) { return m < 720 ? 'AM' : 'PM'; };
    return ap(start) === ap(end) ? range + ' ' + ap(end)
      : clock(s[0]) + ' ' + ap(start) + '–' + clock(s[1]) + ' ' + ap(end);
  }

  // The first session that has not ended yet. India has no daylight saving,
  // so adding 5h30m and reading the UTC fields gives India date and time.
  function nextSession(now) {
    var ist = new Date(now.getTime() + 330 * 60000);
    var nowMinutes = ist.getUTCHours() * 60 + ist.getUTCMinutes();
    for (var i = 0; i < 60; i++) {
      var day = new Date(ist.getTime() + i * 86400000);
      var s = OBO_CLINIC.sessions[day.getUTCDay()];
      if (!s || OBO_CLINIC.closedDates.indexOf(day.toISOString().slice(0, 10)) !== -1) continue;
      if (i === 0 && nowMinutes >= minutes(s[1])) continue;
      return { date: day.toISOString().slice(0, 10), day: day.getUTCDay(), hours: s };
    }
    return null;
  }
  OBO_CLINIC.nextSession = nextSession;

  var lang = TEXT[document.documentElement.lang] ? document.documentElement.lang : 'en';
  var next = nextSession(new Date());
  if (!next) return;
  document.querySelectorAll('[data-next-clinic]').forEach(function (el) {
    var t = TEXT[lang];
    var line = document.createElement('b');
    line.textContent = t.next + ': ' + t.days[next.day] + ', ' + hours(next.hours, lang);
    var note = document.createElement('span');
    note.textContent = t.note;
    el.textContent = '';
    el.appendChild(line);
    el.appendChild(note);
    el.hidden = false;
  });
})();
