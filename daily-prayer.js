
"use strict";

// فهرست رایج ذکرهای روزهای هفته
// ترتیب آرایه: یکشنبه، دوشنبه، سه‌شنبه، چهارشنبه، پنجشنبه، جمعه، شنبه

const dailyPrayers = [
  {
    day: "یکشنبه",
    arabic: "يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    meaning: "ای صاحب شکوه و بزرگواری"
  },
  {
    day: "دوشنبه",
    arabic: "يَا قَاضِيَ الْحَاجَاتِ",
    meaning: "ای برآورنده نیازها"
  },
  {
    day: "سه‌شنبه",
    arabic: "يَا أَرْحَمَ الرَّاحِمِينَ",
    meaning: "ای مهربان‌ترین مهربانان"
  },
  {
    day: "چهارشنبه",
    arabic: "يَا حَيُّ يَا قَيُّومُ",
    meaning: "ای زنده و پاینده"
  },
  {
    day: "پنجشنبه",
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ الْمَلِكُ الْحَقُّ الْمُبِينُ",
    meaning: "معبودی جز خدای فرمانروای برحق و آشکار نیست"
  },
  {
    day: "جمعه",
    arabic: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ",
    meaning: "خدایا بر محمد و خاندان محمد درود فرست"
  },
  {
    day: "شنبه",
    arabic: "يَا رَبَّ الْعَالَمِينَ",
    meaning: "ای پروردگار جهانیان"
  }
];

function showDailyPrayer() {
  // ساعت محلی تهران
  const today = new Date();

  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Tehran",
    weekday: "long"
  }).format(today);

  const weekdayNumbers = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6
  };

  const index = weekdayNumbers[weekday];
  const prayer = dailyPrayers[index];

  const dayElement = document.getElementById("prayer-day");
  const arabicElement = document.getElementById("prayer-arabic");
  const meaningElement = document.getElementById("prayer-meaning");

  if (!prayer) return;

  if (dayElement) {
    dayElement.textContent = prayer.day;
  }

  if (arabicElement) {
    arabicElement.textContent = prayer.arabic;
  }

  if (meaningElement) {
    meaningElement.textContent = prayer.meaning;
  }
}

// اجرا پس از آماده‌شدن صفحه
document.addEventListener("DOMContentLoaded", showDailyPrayer);
