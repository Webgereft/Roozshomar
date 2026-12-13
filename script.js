
// ذکر روزهای هفته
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

// نمایش ذکر روز جاری
function showDailyPrayer() {
  const today = new Date();

  // جاوااسکریپت: یکشنبه = 0، شنبه = 6
  const dayIndex = today.getDay();

  const prayer = dailyPrayers[dayIndex];

  const dayElement = document.getElementById("prayer-day");
  const arabicElement = document.getElementById("prayer-arabic");
  const meaningElement = document.getElementById("prayer-meaning");

  if (dayElement) dayElement.textContent = prayer.day;
  if (arabicElement) arabicElement.textContent = prayer.arabic;
  if (meaningElement) meaningElement.textContent = prayer.meaning;
}

// اجرای نمایش ذکر
showDailyPrayer();
