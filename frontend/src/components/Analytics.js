import React, { useState, useMemo } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

// Fungsi menghitung kebutuhan kalori berdasarkan profil user (sesuai rekomendasi ahli)
const calculateCalorieGoal = (user) => {
  if (!user) return 2350;

  const { ageCategory, gender, weight, height } = user;

  // Rumus Harris-Benedict (disesuaikan dengan kategori usia)
  let bmr = 0;

  if (gender === "Male") {
    bmr =
      88.362 +
      13.397 * weight +
      4.799 * height -
      5.677 * getAgeFromCategory(ageCategory);
  } else {
    bmr =
      447.593 +
      9.247 * weight +
      3.098 * height -
      4.33 * getAgeFromCategory(ageCategory);
  }

  // Aktivitas fisik rata-rata (sedentary)
  const tdee = bmr * 1.2;

  // Adjust berdasarkan kategori usia
  return Math.round(adjustCaloriesByAge(tdee, ageCategory));
};

// Fungsi mendapatkan usia rata-rata dari kategori
const getAgeFromCategory = (ageCategory) => {
  switch (ageCategory) {
    case "balita":
      return 2;
    case "anak_kecil":
      return 5;
    case "anak_anak":
      return 8;
    case "remaja_awal":
      return 11;
    case "remaja":
      return 14;
    case "remaja_akhir":
      return 17;
    case "dewasa_muda":
      return 24;
    case "dewasa":
      return 40;
    case "pra_lansia":
      return 57;
    case "lansia":
      return 70;
    default:
      return 30;
  }
};

// Adjust kalori berdasarkan rekomendasi usia
const adjustCaloriesByAge = (calories, ageCategory) => {
  switch (ageCategory) {
    case "balita":
      return 1350;
    case "anak_kecil":
      return 1550;
    case "anak_anak":
      return 1700;
    case "remaja_awal":
      return 2100;
    case "remaja":
      return 2350;
    case "remaja_akhir":
      return 2450;
    case "dewasa_muda":
      return calories;
    case "dewasa":
      return calories * 0.95;
    case "pra_lansia":
      return calories * 0.85;
    case "lansia":
      return calories * 0.75;
    default:
      return calories;
  }
};

// Fungsi menghitung target makronutrien berdasarkan profil
const calculateMacroGoals = (user, calorieGoal) => {
  // Rekomendasi ahli: Protein 15-25%, Karbohidrat 45-65%, Lemak 20-35%
  const proteinPercentage = 0.2; // 20%
  const carbPercentage = 0.55; // 55%
  const fatPercentage = 0.25; // 25%

  // Adjust berdasarkan usia
  const ageCategory = user?.ageCategory;
  if (
    ageCategory === "remaja_awal" ||
    ageCategory === "remaja" ||
    ageCategory === "remaja_akhir"
  ) {
    // Remaja butuh lebih banyak protein untuk pertumbuhan
    return {
      protein: Math.round((calorieGoal * 0.25) / 4), // 25% untuk protein
      carbs: Math.round((calorieGoal * 0.5) / 4), // 50% untuk karbo
      fat: Math.round((calorieGoal * 0.25) / 9), // 25% untuk lemak
    };
  }

  if (ageCategory === "lansia" || ageCategory === "pra_lansia") {
    // Lansia butuh lebih banyak protein untuk menjaga massa otot
    return {
      protein: Math.round((calorieGoal * 0.25) / 4),
      carbs: Math.round((calorieGoal * 0.5) / 4),
      fat: Math.round((calorieGoal * 0.25) / 9),
    };
  }

  // Dewasa normal
  return {
    protein: Math.round((calorieGoal * proteinPercentage) / 4),
    carbs: Math.round((calorieGoal * carbPercentage) / 4),
    fat: Math.round((calorieGoal * fatPercentage) / 9),
  };
};

// Fungsi menghitung target air minum berdasarkan berat badan
const calculateWaterGoal = (user) => {
  if (!user?.weight) return 2000;

  // Rekomendasi: 30-35 ml per kg berat badan
  const waterML = user.weight * 35;
  return Math.round(waterML / 100) * 100; // Bulatkan ke ratusan terdekat
};

const Analytics = ({ foodLogs, user }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [barChartMetric, setBarChartMetric] = useState("calories");
  const [timeRange, setTimeRange] = useState("7days");
  const [activeTab, setActiveTab] = useState("overview");
  const [waterIntake, setWaterIntake] = useState(0);

  // Process data FIRST - sebelum semua fungsi yang membutuhkannya
  const processedData = useMemo(() => {
    if (!foodLogs) return {};
    return foodLogs.reduce((acc, log) => {
      if (log.date) {
        const date = new Date(log.date).toLocaleDateString("en-CA");
        if (!acc[date]) {
          acc[date] = {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0,
            logs: [],
          };
        }
        acc[date].calories += log.calories;
        acc[date].protein += log.protein;
        acc[date].carbs += log.carbohydrates;
        acc[date].fat += log.fat;
        acc[date].logs.push(log);
      }
      return acc;
    }, {});
  }, [foodLogs]);

  // Calculate goals berdasarkan profil user
  const userCalorieGoal = useMemo(() => calculateCalorieGoal(user), [user]);
  const userMacroGoals = useMemo(
    () => calculateMacroGoals(user, userCalorieGoal),
    [user, userCalorieGoal]
  );
  const userWaterGoal = useMemo(() => calculateWaterGoal(user), [user]);

  // Goal Setting State - setelah processedData
  const [goals, setGoals] = useState({
    calorieGoal: userCalorieGoal,
    waterGoal: userWaterGoal,
    proteinGoal: userMacroGoals.protein,
    carbsGoal: userMacroGoals.carbs,
    fatGoal: userMacroGoals.fat,
  });

  const calorieGoal = goals.calorieGoal;

  // Calculate Nutrition Score - setelah processedData
  const currentNutritionScore = useMemo(() => {
    const selectedDateString = selectedDate.toLocaleDateString("en-CA");
    const selectedDateData = processedData[selectedDateString];

    if (!selectedDateData) return 0;

    const totalCalories = selectedDateData.calories;
    if (totalCalories === 0) return 0;

    let score = 100;

    // Protein score (15-25% ideal)
    const proteinPercentage =
      ((selectedDateData.protein * 4) / totalCalories) * 100;
    if (proteinPercentage < 15 || proteinPercentage > 25) {
      score -= 20;
    }

    // Carb score (45-65% ideal)
    const carbPercentage = ((selectedDateData.carbs * 4) / totalCalories) * 100;
    if (carbPercentage < 45 || carbPercentage > 65) {
      score -= 20;
    }

    // Fat score (20-35% ideal)
    const fatPercentage = ((selectedDateData.fat * 9) / totalCalories) * 100;
    if (fatPercentage < 20 || fatPercentage > 35) {
      score -= 20;
    }

    // Calorie goal adherence
    const calorieDiff = Math.abs(totalCalories - calorieGoal) / calorieGoal;
    if (calorieDiff > 0.2) {
      score -= 20;
    }

    // Meal frequency bonus
    if (selectedDateData.logs.length >= 3) {
      score += 10;
    }

    return Math.max(0, Math.min(100, score));
  }, [selectedDate, calorieGoal, processedData]);

  const [nutritionScore, setNutritionScore] = useState(0);

  // Water Tracking
  const waterProgress = useMemo(() => {
    return Math.min((waterIntake / goals.waterGoal) * 100, 100);
  }, [waterIntake, goals.waterGoal]);

  // Weekly Reports Data
  const generateWeeklyReport = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push(date.toLocaleDateString("en-CA"));
    }

    const weeklyCalories = last7Days.map(
      (date) => processedData[date]?.calories || 0
    );
    const weeklyProtein = last7Days.map(
      (date) => processedData[date]?.protein || 0
    );
    const weeklyCarbs = last7Days.map(
      (date) => processedData[date]?.carbs || 0
    );
    const weeklyFat = last7Days.map((date) => processedData[date]?.fat || 0);

    const avgCalories = weeklyCalories.reduce((a, b) => a + b, 0) / 7;
    const avgProtein = weeklyProtein.reduce((a, b) => a + b, 0) / 7;
    const avgCarbs = weeklyCarbs.reduce((a, b) => a + b, 0) / 7;
    const avgFat = weeklyFat.reduce((a, b) => a + b, 0) / 7;

    const daysMetGoal = weeklyCalories.filter(
      (cal) => cal >= calorieGoal * 0.9 && cal <= calorieGoal * 1.1
    ).length;

    return {
      avgCalories: Math.round(avgCalories),
      avgProtein: Math.round(avgProtein),
      avgCarbs: Math.round(avgCarbs),
      avgFat: Math.round(avgFat),
      daysMetGoal,
      consistency: Math.round((daysMetGoal / 7) * 100),
      trend:
        avgCalories > calorieGoal
          ? "up"
          : avgCalories < calorieGoal * 0.9
          ? "down"
          : "stable",
    };
  };

  // Predictive Analytics
  const calculatePredictiveAnalytics = () => {
    if (!processedData || Object.keys(processedData).length === 0) return null;

    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last30Days.push(date.toLocaleDateString("en-CA"));
    }

    const dailyCalories = last30Days.map(
      (date) => processedData[date]?.calories || 0
    );
    const avgCalorieIntake = dailyCalories.reduce((a, b) => a + b, 0) / 30;

    // Simple prediction model (7700 calories = 1 kg weight change)
    const weeklyCalorieBalance = (avgCalorieIntake - calorieGoal) * 7;
    const predictedWeeklyWeightChange = weeklyCalorieBalance / 7700;
    const predictedMonthlyWeightChange = predictedWeeklyWeightChange * 4;

    return {
      weeklyChange: predictedWeeklyWeightChange,
      monthlyChange: predictedMonthlyWeightChange,
      trend:
        predictedWeeklyWeightChange > 0
          ? "gain"
          : predictedWeeklyWeightChange < 0
          ? "loss"
          : "maintain",
    };
  };

  const getMealPatternAnalysis = () => {
    const selectedDateString = selectedDate.toLocaleDateString("en-CA");
    const dayData = processedData[selectedDateString];

    if (!dayData || dayData.logs.length === 0) {
      return { insights: [], recommendations: [] };
    }

    const insights = [];
    const recommendations = [];

    const mealTimes = dayData.logs.map((log) => {
      const logTime = new Date(log.date);
      return logTime.getHours() * 60 + logTime.getMinutes();
    });

    mealTimes.sort((a, b) => a - b);

    for (let i = 1; i < mealTimes.length; i++) {
      const gap = mealTimes[i] - mealTimes[i - 1];
      if (gap > 240) {
        insights.push("Ada jarak lebih dari 4 jam antara waktu makan");
        recommendations.push(
          "Coba untuk makan dengan interval yang lebih teratur (setiap 3-4 jam)"
        );
      }
    }

    const totalCalories = dayData.calories;
    const proteinPercentage = ((dayData.protein * 4) / totalCalories) * 100;
    const carbPercentage = ((dayData.carbs * 4) / totalCalories) * 100;
    const fatPercentage = ((dayData.fat * 9) / totalCalories) * 100;

    // Rekomendasi ahli gizi
    if (proteinPercentage < 15) {
      insights.push("Asupan protein di bawah rekomendasi (15-25%)");
      recommendations.push(
        "Tambah konsumsi protein seperti daging, ikan, telur, atau kacang-kacangan"
      );
    } else if (proteinPercentage > 25) {
      insights.push("Asupan protein di atas rekomendasi");
      recommendations.push(
        "Pertimbangkan untuk menyeimbangkan dengan lebih banyak karbohidrat kompleks"
      );
    }

    if (carbPercentage > 65) {
      insights.push("Asupan karbohidrat cukup tinggi");
      recommendations.push(
        "Pertimbangkan untuk menyeimbangkan dengan lebih banyak protein dan lemak sehat"
      );
    } else if (carbPercentage < 45) {
      insights.push("Asupan karbohidrat di bawah rekomendasi");
      recommendations.push(
        "Tambah konsumsi karbohidrat kompleks seperti nasi merah, gandum utuh, atau sayuran"
      );
    }

    if (fatPercentage < 20) {
      insights.push("Asupan lemak mungkin terlalu rendah");
      recommendations.push(
        "Tambahkan sumber lemak sehat seperti alpukat, kacang-kacangan, atau minyak zaitun"
      );
    } else if (fatPercentage > 35) {
      insights.push("Asupan lemak di atas rekomendasi");
      recommendations.push(
        "Kurangi konsumsi lemak jenuh dan tingkatkan lemak tak jenuh"
      );
    }

    return { insights, recommendations };
  };

  const getWeeklyStats = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      last7Days.push(date.toLocaleDateString("en-CA"));
    }

    const weeklyData = last7Days.map(
      (date) => processedData[date]?.calories || 0
    );
    const averageCalories = weeklyData.reduce((sum, cal) => sum + cal, 0) / 7;
    const daysMetGoal = weeklyData.filter(
      (cal) => cal >= calorieGoal * 0.9 && cal <= calorieGoal * 1.1
    ).length;

    return {
      averageCalories: Math.round(averageCalories),
      daysMetGoal,
      consistency: Math.round((daysMetGoal / 7) * 100),
    };
  };

  const getTileClassName = ({ date, view }) => {
    if (view === "month") {
      const dateString = date.toLocaleDateString("en-CA");
      if (processedData[dateString]) {
        const calories = processedData[dateString].calories;
        if (calories > calorieGoal) return "calorie-red";
        if (calories < calorieGoal * 0.9) return "calorie-green";
        return "calorie-yellow";
      }
    }
    return null;
  };

  const lineChartData = useMemo(() => {
    let daysToShow = 7;
    if (timeRange === "30days") daysToShow = 30;
    if (timeRange === "14days") daysToShow = 14;

    const labels = [];
    const data = [];
    const goalData = [];

    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toLocaleDateString("en-CA");

      let label;
      if (timeRange === "7days") {
        label = date.toLocaleDateString("id-ID", {
          weekday: "short",
          day: "numeric",
        });
      } else if (timeRange === "14days") {
        label = date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        });
      } else {
        label = date.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        });
      }

      labels.push(label);
      data.push(processedData[dateString]?.calories || 0);
      goalData.push(calorieGoal);
    }

    return {
      labels,
      datasets: [
        {
          label: "Target Kalori",
          data: goalData,
          borderColor: "#95a5a6",
          backgroundColor: "rgba(149, 165, 166, 0.1)",
          borderDash: [5, 5],
          fill: false,
          tension: 0,
        },
        {
          label: "Konsumsi Aktual",
          data,
          borderColor: "#20c997",
          backgroundColor: "rgba(32, 201, 151, 0.2)",
          fill: true,
          tension: 0.3,
        },
      ],
    };
  }, [processedData, timeRange, calorieGoal]);

  const macronutrientData = useMemo(() => {
    const selectedDateString = selectedDate.toLocaleDateString("en-CA");
    const dayData = processedData[selectedDateString];

    if (!dayData) {
      return {
        labels: ["Tidak ada data"],
        datasets: [
          {
            data: [1],
            backgroundColor: ["#e9ecef"],
          },
        ],
      };
    }

    const proteinCalories = dayData.protein * 4;
    const carbCalories = dayData.carbs * 4;
    const fatCalories = dayData.fat * 9;

    return {
      labels: ["Protein", "Karbohidrat", "Lemak"],
      datasets: [
        {
          data: [proteinCalories, carbCalories, fatCalories],
          backgroundColor: ["#3498db", "#f1c40f", "#e74c3c"],
          borderWidth: 2,
          borderColor: "#fff",
        },
      ],
    };
  }, [processedData, selectedDate]);

  const barChartData = useMemo(() => {
    const dateString = selectedDate.toLocaleDateString("en-CA");
    const logsForSelectedDay = foodLogs.filter(
      (log) =>
        log.date &&
        new Date(log.date).toLocaleDateString("en-CA") === dateString
    );
    const dataByMeal = { Breakfast: 0, Lunch: 0, Dinner: 0, Snacks: 0 };
    const metricMap = {
      calories: "calories",
      protein: "protein",
      carbs: "carbohydrates",
      fat: "fat",
    };
    const metric = metricMap[barChartMetric];

    logsForSelectedDay.forEach((log) => {
      dataByMeal[log.mealType] += log[metric] || 0;
    });

    return {
      labels: ["Sarapan", "Makan Siang", "Makan Malam", "Cemilan"],
      datasets: [
        {
          label: `Total ${
            barChartMetric.charAt(0).toUpperCase() + barChartMetric.slice(1)
          }`,
          data: [
            dataByMeal.Breakfast,
            dataByMeal.Lunch,
            dataByMeal.Dinner,
            dataByMeal.Snacks,
          ],
          backgroundColor: ["#3498db", "#f1c40f", "#e74c3c", "#9b59b6"],
          borderRadius: 8,
        },
      ],
    };
  }, [foodLogs, selectedDate, barChartMetric]);

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(0,0,0,0.05)" },
        ticks: { font: { size: 11 } },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
    interaction: {
      intersect: false,
      mode: "index",
    },
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: "y",
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: "rgba(0,0,0,0.05)" },
        ticks: { font: { size: 11 } },
      },
      y: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
      },
    },
    cutout: "65%",
  };

  // Data untuk render
  const selectedDateString = selectedDate.toLocaleDateString("en-CA");
  const selectedDateData = processedData[selectedDateString];
  const calorieDifference = selectedDateData
    ? selectedDateData.calories - calorieGoal
    : -calorieGoal;
  const weeklyStats = getWeeklyStats();
  const patternAnalysis = getMealPatternAnalysis();
  const weeklyReport = generateWeeklyReport();
  const prediction = calculatePredictiveAnalytics();

  const getFrequentFoods = () => {
    const allFoods = {};
    foodLogs.forEach((log) => {
      allFoods[log.foodName] = (allFoods[log.foodName] || 0) + 1;
    });

    return Object.entries(allFoods)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([food, count]) => ({ food, count }));
  };

  const frequentFoods = getFrequentFoods();

  // Update nutrition score ketika data berubah
  React.useEffect(() => {
    setNutritionScore(currentNutritionScore);
  }, [currentNutritionScore]);

  // Update goals ketika user berubah
  React.useEffect(() => {
    setGoals({
      calorieGoal: userCalorieGoal,
      waterGoal: userWaterGoal,
      proteinGoal: userMacroGoals.protein,
      carbsGoal: userMacroGoals.carbs,
      fatGoal: userMacroGoals.fat,
    });
  }, [userCalorieGoal, userWaterGoal, userMacroGoals]);

  return (
    <div className="analytics-container modern">
      {/* HEADER */}
      <div className="analytics-header">
        <div className="header-content">
          <h1>Analisis Nutrisi</h1>
          <p>Pantau perkembangan dan pola konsumsi makanan Anda</p>
          {user && (
            <div className="user-profile-info">
              <span className="profile-badge">👤 {user.name}</span>
              <span className="profile-badge">
                🎯 {user.ageCategory?.replace(/_/g, " ")}
              </span>
              <span className="profile-badge">
                {user.gender === "Male" ? "👨" : "👩"}{" "}
                {user.gender === "Male" ? "Laki-laki" : "Perempuan"}
              </span>
            </div>
          )}
        </div>
        <div className="date-display">
          {selectedDate.toLocaleDateString("id-ID", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="analytics-tabs">
        <button
          className={`tab-button ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          <span className="tab-icon">📊</span>
          <span className="tab-text">Overview</span>
        </button>
        <button
          className={`tab-button ${activeTab === "goals" ? "active" : ""}`}
          onClick={() => setActiveTab("goals")}
        >
          <span className="tab-icon">🎯</span>
          <span className="tab-text">Goals</span>
        </button>
        <button
          className={`tab-button ${activeTab === "weekly" ? "active" : ""}`}
          onClick={() => setActiveTab("weekly")}
        >
          <span className="tab-icon">📈</span>
          <span className="tab-text">Weekly</span>
        </button>
        <button
          className={`tab-button ${activeTab === "predictive" ? "active" : ""}`}
          onClick={() => setActiveTab("predictive")}
        >
          <span className="tab-icon">🔮</span>
          <span className="tab-text">Predictive</span>
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <>
          {/* STATISTIK UTAMA */}
          <div className="main-stats-grid">
            <div className="stat-card">
              <div className="stat-content">
                <div className="stat-main">
                  <div className="stat-value">
                    {calorieGoal.toLocaleString()}
                  </div>
                  <div className="stat-label">Target Kalori</div>
                  <div className="stat-source">Berdasarkan profil Anda</div>
                </div>
                <div className="stat-icon">🎯</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-content">
                <div className="stat-main">
                  <div className="stat-value">
                    {selectedDateData
                      ? selectedDateData.calories.toLocaleString()
                      : "0"}
                  </div>
                  <div className="stat-label">Konsumsi Hari Ini</div>
                  <div className="stat-source">Total asupan kalori</div>
                </div>
                <div className="stat-icon">🍽️</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-content">
                <div className="stat-main">
                  <div
                    className={`stat-value ${
                      nutritionScore >= 80
                        ? "positive"
                        : nutritionScore >= 60
                        ? "neutral"
                        : "negative"
                    }`}
                  >
                    {nutritionScore}%
                  </div>
                  <div className="stat-label">Nutrition Score</div>
                  <div className="stat-source">Kualitas nutrisi hari ini</div>
                </div>
                <div className="stat-icon">⭐</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-content">
                <div className="stat-main">
                  <div className="stat-value">{weeklyStats.consistency}%</div>
                  <div className="stat-label">Konsistensi Mingguan</div>
                  <div className="stat-source">Pencapaian target 7 hari</div>
                </div>
                <div className="stat-icon">📊</div>
              </div>
            </div>
          </div>

          {/* WATER TRACKING */}
          <div className="water-tracking-card">
            <div className="water-header">
              <h3>💧 Water Intake Tracker</h3>
              <span className="water-goal">
                {waterIntake}ml / {goals.waterGoal}ml
              </span>
            </div>
            <div className="water-info">
              <span className="water-source">
                Rekomendasi: {Math.round(user?.weight * 0.035)}ml per kg berat
                badan
              </span>
            </div>
            <div className="water-progress-bar">
              <div
                className="water-progress-fill"
                style={{ width: `${waterProgress}%` }}
              ></div>
            </div>
            <div className="water-controls">
              <button
                onClick={() =>
                  setWaterIntake((prev) => Math.max(0, prev - 250))
                }
              >
                -250ml
              </button>
              <button onClick={() => setWaterIntake((prev) => prev + 250)}>
                +250ml
              </button>
              <button onClick={() => setWaterIntake((prev) => prev + 500)}>
                +500ml
              </button>
              <button onClick={() => setWaterIntake(0)}>Reset</button>
            </div>
          </div>

          {/* CHART SECTION */}
          <div className="charts-section">
            <div className="chart-row">
              <div className="chart-card large">
                <div className="chart-header">
                  <h3>Tren Konsumsi Kalori</h3>
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="chart-filter"
                  >
                    <option value="7days">7 Hari Terakhir</option>
                    <option value="14days">14 Hari Terakhir</option>
                    <option value="30days">30 Hari Terakhir</option>
                  </select>
                </div>
                <div className="chart-wrapper">
                  <Line data={lineChartData} options={lineChartOptions} />
                </div>
              </div>
            </div>

            <div className="chart-row">
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Komposisi Makronutrien</h3>
                  <div className="macro-info">
                    <span className="macro-item protein">
                      Protein: {goals.proteinGoal}g
                    </span>
                    <span className="macro-item carbs">
                      Karbo: {goals.carbsGoal}g
                    </span>
                    <span className="macro-item fat">
                      Lemak: {goals.fatGoal}g
                    </span>
                  </div>
                </div>
                <div className="chart-wrapper">
                  <Doughnut
                    data={macronutrientData}
                    options={doughnutOptions}
                  />
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-header">
                  <h3>Distribusi per Waktu Makan</h3>
                  <select
                    value={barChartMetric}
                    onChange={(e) => setBarChartMetric(e.target.value)}
                    className="chart-filter"
                  >
                    <option value="calories">Kalori</option>
                    <option value="protein">Protein</option>
                    <option value="carbs">Karbohidrat</option>
                    <option value="fat">Lemak</option>
                  </select>
                </div>
                <div className="chart-wrapper">
                  <Bar data={barChartData} options={barChartOptions} />
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM SECTION */}
          <div className="bottom-section">
            <div className="bottom-grid">
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Kalender Konsumsi</h3>
                </div>
                <div className="calendar-container">
                  <Calendar
                    onChange={setSelectedDate}
                    value={selectedDate}
                    tileClassName={getTileClassName}
                    className="custom-calendar"
                  />
                  <div className="calendar-legend">
                    <div className="legend-item">
                      <span className="color-dot green"></span>
                      <span>Di Bawah Target</span>
                    </div>
                    <div className="legend-item">
                      <span className="color-dot yellow"></span>
                      <span>Target Tercapai</span>
                    </div>
                    <div className="legend-item">
                      <span className="color-dot red"></span>
                      <span>Melebihi Target</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-header">
                  <h3>Makanan Paling Sering</h3>
                </div>
                <div className="frequent-foods-list">
                  {frequentFoods.length > 0 ? (
                    frequentFoods.map((item, index) => (
                      <div key={item.food} className="food-item">
                        <div className="food-rank">#{index + 1}</div>
                        <div className="food-info">
                          <div className="food-name">{item.food}</div>
                          <div className="food-count">{item.count} kali</div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">📝</div>
                      <p>Belum ada data makanan</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="chart-card">
                <div className="chart-header">
                  <h3>Insight & Rekomendasi</h3>
                </div>
                <div className="insights-container">
                  {patternAnalysis.insights.length > 0 ? (
                    <div className="insights-content">
                      <div className="insight-section">
                        <h4>📊 Analisis Hari Ini</h4>
                        {patternAnalysis.insights.map((insight, index) => (
                          <div key={index} className="insight-item">
                            {insight}
                          </div>
                        ))}
                      </div>
                      <div className="recommendation-section">
                        <h4>💡 Saran Perbaikan</h4>
                        {patternAnalysis.recommendations.map((rec, index) => (
                          <div key={index} className="recommendation-item">
                            {rec}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">
                        {selectedDateData ? "✅" : "📅"}
                      </div>
                      <p>
                        {selectedDateData
                          ? "Pola makan Anda sudah baik! Pertahankan konsistensi."
                          : "Belum ada data untuk dianalisis hari ini."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* GOALS TAB */}
      {activeTab === "goals" && (
        <div className="goals-tab">
          <div className="goals-header">
            <h2>🎯 Target Nutrisi Personal</h2>
            <p>Berdasarkan profil dan rekomendasi ahli gizi</p>
          </div>

          <div className="goals-grid">
            <div className="goal-card">
              <h3>🔥 Target Kalori</h3>
              <div className="goal-value">{goals.calorieGoal} kcal</div>
              <div className="goal-description">
                Kebutuhan harian berdasarkan profil Anda
              </div>
              <div className="goal-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: selectedDateData
                        ? `${Math.min(
                            (selectedDateData.calories / goals.calorieGoal) *
                              100,
                            100
                          )}%`
                        : "0%",
                    }}
                  ></div>
                </div>
                <span className="progress-text">
                  {selectedDateData ? selectedDateData.calories : 0} /{" "}
                  {goals.calorieGoal} kcal
                </span>
              </div>
            </div>

            <div className="goal-card">
              <h3>💧 Target Air Minum</h3>
              <div className="goal-value">{goals.waterGoal} ml</div>
              <div className="goal-description">
                {Math.round(user?.weight * 0.035)}ml per kg berat badan
              </div>
              <div className="goal-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill water"
                    style={{ width: `${waterProgress}%` }}
                  ></div>
                </div>
                <span className="progress-text">
                  {waterIntake} / {goals.waterGoal} ml
                </span>
              </div>
              <div className="water-controls-small">
                <button
                  onClick={() =>
                    setWaterIntake((prev) => Math.max(0, prev - 250))
                  }
                >
                  -250ml
                </button>
                <button onClick={() => setWaterIntake((prev) => prev + 250)}>
                  +250ml
                </button>
              </div>
            </div>

            <div className="goal-card">
              <h3>🥩 Target Protein</h3>
              <div className="goal-value">{goals.proteinGoal} g</div>
              <div className="goal-description">20-25% dari total kalori</div>
              <div className="goal-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill protein"
                    style={{
                      width: selectedDateData
                        ? `${Math.min(
                            (selectedDateData.protein / goals.proteinGoal) *
                              100,
                            100
                          )}%`
                        : "0%",
                    }}
                  ></div>
                </div>
                <span className="progress-text">
                  {selectedDateData ? Math.round(selectedDateData.protein) : 0}{" "}
                  / {goals.proteinGoal} g
                </span>
              </div>
            </div>

            <div className="goal-card">
              <h3>🌾 Target Karbohidrat</h3>
              <div className="goal-value">{goals.carbsGoal} g</div>
              <div className="goal-description">50-55% dari total kalori</div>
              <div className="goal-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill carbs"
                    style={{
                      width: selectedDateData
                        ? `${Math.min(
                            (selectedDateData.carbs / goals.carbsGoal) * 100,
                            100
                          )}%`
                        : "0%",
                    }}
                  ></div>
                </div>
                <span className="progress-text">
                  {selectedDateData ? Math.round(selectedDateData.carbs) : 0} /{" "}
                  {goals.carbsGoal} g
                </span>
              </div>
            </div>

            <div className="goal-card">
              <h3>🥑 Target Lemak</h3>
              <div className="goal-value">{goals.fatGoal} g</div>
              <div className="goal-description">25% dari total kalori</div>
              <div className="goal-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill fat"
                    style={{
                      width: selectedDateData
                        ? `${Math.min(
                            (selectedDateData.fat / goals.fatGoal) * 100,
                            100
                          )}%`
                        : "0%",
                    }}
                  ></div>
                </div>
                <span className="progress-text">
                  {selectedDateData ? Math.round(selectedDateData.fat) : 0} /{" "}
                  {goals.fatGoal} g
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WEEKLY REPORT TAB */}
      {activeTab === "weekly" && (
        <div className="weekly-report-tab">
          <div className="report-header">
            <h2>📈 Laporan Mingguan</h2>
            <p>Ringkasan performa nutrisi Anda selama 7 hari terakhir</p>
          </div>

          <div className="report-stats-grid">
            <div className="report-stat-card">
              <div className="report-stat-value">
                {weeklyReport.avgCalories}
              </div>
              <div className="report-stat-label">Rata-rata Kalori/Hari</div>
              <div className={`report-stat-trend ${weeklyReport.trend}`}>
                {weeklyReport.trend === "up"
                  ? "📈"
                  : weeklyReport.trend === "down"
                  ? "📉"
                  : "➡️"}
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-stat-value">
                {weeklyReport.consistency}%
              </div>
              <div className="report-stat-label">Konsistensi Target</div>
              <div className="report-stat-detail">
                {weeklyReport.daysMetGoal}/7 hari
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-stat-value">
                {weeklyReport.avgProtein}g
              </div>
              <div className="report-stat-label">Protein Harian</div>
              <div className="report-stat-detail">
                {Math.round(
                  (weeklyReport.avgProtein / goals.proteinGoal) * 100
                )}
                % dari target
              </div>
            </div>

            <div className="report-stat-card">
              <div className="report-stat-value">{nutritionScore}%</div>
              <div className="report-stat-label">Skor Nutrisi</div>
              <div className="report-stat-detail">
                {nutritionScore >= 80
                  ? "Excellent"
                  : nutritionScore >= 60
                  ? "Good"
                  : "Perlu Perbaikan"}
              </div>
            </div>
          </div>

          <div className="report-details">
            <div className="detail-card">
              <h4>🎯 Pencapaian Mingguan</h4>
              <ul>
                <li>
                  Hari memenuhi target:{" "}
                  <strong>{weeklyReport.daysMetGoal}/7</strong>
                </li>
                <li>
                  Konsistensi: <strong>{weeklyReport.consistency}%</strong>
                </li>
                <li>
                  Rata-rata selisih kalori:{" "}
                  <strong>
                    {Math.abs(weeklyReport.avgCalories - calorieGoal)} kcal
                  </strong>
                </li>
                <li>
                  Trend:{" "}
                  <strong>
                    {weeklyReport.trend === "up"
                      ? "Naik"
                      : weeklyReport.trend === "down"
                      ? "Turun"
                      : "Stabil"}
                  </strong>
                </li>
              </ul>
            </div>

            <div className="detail-card">
              <h4>📊 Rata-rata Makronutrien</h4>
              <ul>
                <li>
                  Protein: <strong>{weeklyReport.avgProtein}g</strong> (target:{" "}
                  {goals.proteinGoal}g)
                </li>
                <li>
                  Karbohidrat: <strong>{weeklyReport.avgCarbs}g</strong>{" "}
                  (target: {goals.carbsGoal}g)
                </li>
                <li>
                  Lemak: <strong>{weeklyReport.avgFat}g</strong> (target:{" "}
                  {goals.fatGoal}g)
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* PREDICTIVE ANALYTICS TAB */}
      {activeTab === "predictive" && (
        <div className="predictive-tab">
          <div className="predictive-header">
            <h2>🔮 Predictive Analytics</h2>
            <p>
              Prediksi berdasarkan pola konsumsi Anda selama 30 hari terakhir
            </p>
          </div>

          {prediction ? (
            <div className="prediction-cards">
              <div className="prediction-card">
                <h3>📅 Prediksi Mingguan</h3>
                <div className={`prediction-value ${prediction.trend}`}>
                  {prediction.weeklyChange > 0 ? "+" : ""}
                  {prediction.weeklyChange.toFixed(2)} kg
                </div>
                <div className="prediction-label">
                  {prediction.trend === "gain"
                    ? "Kenaikan berat badan diprediksi"
                    : prediction.trend === "loss"
                    ? "Penurunan berat badan diprediksi"
                    : "Berat badan stabil"}
                </div>
              </div>

              <div className="prediction-card">
                <h3>📊 Prediksi Bulanan</h3>
                <div className={`prediction-value ${prediction.trend}`}>
                  {prediction.monthlyChange > 0 ? "+" : ""}
                  {prediction.monthlyChange.toFixed(2)} kg
                </div>
                <div className="prediction-label">
                  {Math.abs(prediction.monthlyChange) > 2
                    ? "Perubahan signifikan terdeteksi"
                    : "Perubahan bertahap"}
                </div>
              </div>

              <div className="prediction-card">
                <h3>💡 Rekomendasi</h3>
                <div className="recommendation-text">
                  {prediction.trend === "gain"
                    ? "Pertimbangkan untuk mengurangi asupan kalori sebanyak 200-300 kcal/hari"
                    : prediction.trend === "loss"
                    ? "Tingkatkan asupan kalori sebanyak 200-300 kcal/hari untuk maintenance"
                    : "Pertahankan pola makan Anda saat ini, sudah optimal!"}
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-prediction">
              <div className="empty-icon">📊</div>
              <p>Data tidak cukup untuk prediksi. Butuh data 30 hari.</p>
            </div>
          )}

          <div className="prediction-info">
            <h4>ℹ️ Cara Kerja Prediksi</h4>
            <p>
              Prediksi berdasarkan rata-rata konsumsi kalori 30 hari terakhir
              dan prinsip bahwa 7700 kalori setara dengan 1 kg berat badan.
              Hasil prediksi dapat berubah berdasarkan metabolisme individu dan
              faktor lainnya.
            </p>
          </div>
        </div>
      )}

      {/* STYLES */}
      <style jsx>{`
        .analytics-container.modern {
          padding: clamp(12px, 3vw, 24px);
          background: #f8f9fa;
          min-height: 100vh;
          font-family: "Poppins", sans-serif;
          max-width: 100%;
          overflow-x: hidden;
          box-sizing: border-box;
        }

        /* HEADER */
        .analytics-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: clamp(16px, 4vw, 24px);
          padding-bottom: clamp(12px, 3vw, 20px);
          border-bottom: 1px solid #e9ecef;
          flex-wrap: wrap;
          gap: clamp(8px, 2vw, 16px);
          width: 100%;
        }

        .header-content {
          flex: 1 1 300px;
          min-width: 0;
        }

        .header-content h1 {
          color: #2c3e50;
          font-size: clamp(1.5rem, 4vw, 2.25rem);
          font-weight: 700;
          margin: 0 0 clamp(4px, 1vw, 8px) 0;
          line-height: 1.2;
          word-wrap: break-word;
        }

        .header-content p {
          color: #7f8c8d;
          font-size: clamp(0.9rem, 2.5vw, 1.1rem);
          margin: 0 0 clamp(8px, 2vw, 12px) 0;
          font-weight: 400;
        }

        .user-profile-info {
          display: flex;
          gap: clamp(6px, 1.5vw, 12px);
          flex-wrap: wrap;
        }

        .profile-badge {
          background: #e3f2fd;
          color: #1976d2;
          padding: clamp(4px, 1vw, 6px) clamp(8px, 2vw, 12px);
          border-radius: 16px;
          font-size: clamp(0.75rem, 2vw, 0.85rem);
          font-weight: 500;
          white-space: nowrap;
        }

        .date-display {
          background: white;
          padding: clamp(8px, 2vw, 12px) clamp(12px, 3vw, 20px);
          border-radius: 12px;
          font-size: clamp(0.8rem, 2.2vw, 0.95rem);
          color: #2c3e50;
          font-weight: 500;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          border: 1px solid #e9ecef;
          white-space: nowrap;
          flex-shrink: 0;
        }

        /* TABS */
        .analytics-tabs {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: clamp(4px, 1vw, 8px);
          margin-bottom: clamp(16px, 4vw, 24px);
          background: white;
          padding: clamp(6px, 1.5vw, 8px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .tab-button {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: clamp(10px, 2.5vw, 12px) clamp(8px, 2vw, 12px);
          border: none;
          background: transparent;
          border-radius: 8px;
          font-weight: 500;
          color: #7f8c8d;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: clamp(0.75rem, 2vw, 0.8rem);
          min-height: 60px;
        }

        .tab-button:hover {
          background: #f8f9fa;
          color: #2c3e50;
        }

        .tab-button.active {
          background: #3498db;
          color: white;
          box-shadow: 0 2px 8px rgba(52, 152, 219, 0.3);
        }

        .tab-icon {
          font-size: clamp(1rem, 3vw, 1.2rem);
        }

        .tab-text {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          font-weight: 500;
        }

        /* MAIN STATS */
        .main-stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: clamp(8px, 2vw, 12px);
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .stat-card {
          background: white;
          padding: clamp(12px, 3vw, 16px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          border: 1px solid #f1f3f4;
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        }

        .stat-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
        }

        .stat-main {
          flex: 1;
        }

        .stat-value {
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: 2px;
          line-height: 1;
        }

        .stat-value.positive {
          color: #27ae60;
        }
        .stat-value.negative {
          color: #e74c3c;
        }
        .stat-value.neutral {
          color: #3498db;
        }

        .stat-label {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
          font-weight: 500;
          margin-bottom: 2px;
        }

        .stat-source {
          font-size: clamp(0.6rem, 1.6vw, 0.65rem);
          color: #95a5a6;
        }

        .stat-icon {
          font-size: clamp(1.5rem, 4vw, 2rem);
          opacity: 0.8;
          flex-shrink: 0;
        }

        /* WATER TRACKING */
        .water-tracking-card {
          background: white;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          margin-bottom: clamp(16px, 4vw, 24px);
          border: 1px solid #f1f3f4;
        }

        .water-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          flex-wrap: wrap;
          gap: 8px;
        }

        .water-header h3 {
          margin: 0;
          color: #2c3e50;
          font-size: clamp(0.9rem, 2.5vw, 1rem);
        }

        .water-goal {
          color: #3498db;
          font-weight: 600;
          font-size: clamp(0.8rem, 2.2vw, 0.85rem);
        }

        .water-info {
          margin-bottom: clamp(8px, 2vw, 12px);
        }

        .water-source {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
        }

        .water-progress-bar {
          width: 100%;
          height: 10px;
          background: #e9ecef;
          border-radius: 5px;
          overflow: hidden;
          margin-bottom: clamp(12px, 3vw, 16px);
        }

        .water-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #3498db, #2980b9);
          border-radius: 5px;
          transition: width 0.3s ease;
        }

        .water-controls {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: clamp(6px, 1.5vw, 8px);
        }

        .water-controls button {
          padding: clamp(8px, 2vw, 10px) clamp(8px, 2vw, 12px);
          border: 1px solid #3498db;
          background: white;
          color: #3498db;
          border-radius: 6px;
          cursor: pointer;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .water-controls button:hover {
          background: #3498db;
          color: white;
        }

        /* CHARTS SECTION */
        .charts-section {
          margin-bottom: clamp(20px, 5vw, 32px);
        }

        .chart-row {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 3vw, 16px);
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .chart-card {
          background: white;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          border: 1px solid #f1f3f4;
        }

        .chart-card.large {
          width: 100%;
        }

        .chart-header {
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 2vw, 12px);
          margin-bottom: clamp(12px, 3vw, 16px);
        }

        .chart-header h3 {
          color: #2c3e50;
          font-size: clamp(0.9rem, 2.5vw, 1rem);
          font-weight: 600;
          margin: 0;
        }

        .macro-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .macro-item {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
          padding: 4px 8px;
          border-radius: 4px;
          background: #f8f9fa;
        }

        .macro-item.protein {
          border-left: 3px solid #3498db;
        }
        .macro-item.carbs {
          border-left: 3px solid #f1c40f;
        }
        .macro-item.fat {
          border-left: 3px solid #e74c3c;
        }

        .chart-filter {
          padding: clamp(6px, 1.5vw, 8px) clamp(8px, 2vw, 12px);
          border: 1px solid #e9ecef;
          border-radius: 6px;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          background: white;
          color: #2c3e50;
          cursor: pointer;
          outline: none;
          transition: border-color 0.3s ease;
          width: 100%;
          max-width: 200px;
        }

        .chart-filter:focus {
          border-color: #3498db;
        }

        .chart-wrapper {
          height: clamp(200px, 50vw, 250px);
          width: 100%;
        }

        /* BOTTOM SECTION */
        .bottom-section {
          margin-bottom: clamp(20px, 5vw, 32px);
        }

        .bottom-grid {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 3vw, 16px);
        }

        /* GOALS TAB */
        .goals-tab {
          background: white;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .goals-header {
          text-align: center;
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .goals-header h2 {
          color: #2c3e50;
          margin: 0 0 clamp(4px, 1vw, 8px) 0;
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
        }

        .goals-header p {
          color: #7f8c8d;
          margin: 0;
          font-size: clamp(0.8rem, 2.2vw, 0.9rem);
        }

        .goals-grid {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 3vw, 16px);
        }

        .goal-card {
          background: #f8f9fa;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 10px;
          border: 1px solid #e9ecef;
        }

        .goal-card h3 {
          margin: 0 0 clamp(8px, 2vw, 12px) 0;
          color: #2c3e50;
          font-size: clamp(0.9rem, 2.5vw, 1rem);
        }

        .goal-value {
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
          font-weight: 700;
          color: #3498db;
          margin-bottom: clamp(4px, 1vw, 6px);
        }

        .goal-description {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
          margin-bottom: clamp(8px, 2vw, 12px);
        }

        .goal-progress {
          margin-bottom: clamp(8px, 2vw, 12px);
        }

        .progress-bar {
          width: 100%;
          height: 6px;
          background: #e9ecef;
          border-radius: 3px;
          overflow: hidden;
          margin-bottom: 6px;
        }

        .progress-fill {
          height: 100%;
          background: #27ae60;
          border-radius: 3px;
          transition: width 0.3s ease;
        }

        .progress-fill.water {
          background: #3498db;
        }

        .progress-fill.protein {
          background: #e74c3c;
        }

        .progress-fill.carbs {
          background: #f1c40f;
        }

        .progress-fill.fat {
          background: #9b59b6;
        }

        .progress-text {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
        }

        .water-controls-small {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .water-controls-small button {
          padding: clamp(6px, 1.5vw, 8px) clamp(8px, 2vw, 12px);
          border: 1px solid #3498db;
          background: white;
          color: #3498db;
          border-radius: 4px;
          cursor: pointer;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .water-controls-small button:hover {
          background: #3498db;
          color: white;
        }

        /* WEEKLY REPORT */
        .weekly-report-tab {
          background: white;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .report-header {
          text-align: center;
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .report-header h2 {
          color: #2c3e50;
          margin: 0 0 clamp(4px, 1vw, 8px) 0;
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
        }

        .report-header p {
          color: #7f8c8d;
          margin: 0;
          font-size: clamp(0.8rem, 2.2vw, 0.9rem);
        }

        .report-stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: clamp(8px, 2vw, 12px);
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .report-stat-card {
          background: #f8f9fa;
          padding: clamp(12px, 3vw, 16px);
          border-radius: 10px;
          text-align: center;
          border: 1px solid #e9ecef;
        }

        .report-stat-value {
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
          font-weight: 700;
          color: #2c3e50;
          margin-bottom: clamp(4px, 1vw, 6px);
        }

        .report-stat-label {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
          margin-bottom: clamp(4px, 1vw, 6px);
        }

        .report-stat-detail {
          font-size: clamp(0.65rem, 1.6vw, 0.7rem);
          color: #95a5a6;
        }

        .report-stat-trend.up {
          color: #e74c3c;
        }
        .report-stat-trend.down {
          color: #27ae60;
        }

        .report-details {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 3vw, 16px);
        }

        .detail-card {
          background: #f8f9fa;
          padding: clamp(12px, 3vw, 16px);
          border-radius: 10px;
          border: 1px solid #e9ecef;
        }

        .detail-card h4 {
          margin: 0 0 clamp(8px, 2vw, 12px) 0;
          color: #2c3e50;
          font-size: clamp(0.9rem, 2.5vw, 1rem);
        }

        .detail-card ul {
          margin: 0;
          padding-left: 16px;
        }

        .detail-card li {
          margin-bottom: clamp(4px, 1vw, 6px);
          color: #7f8c8d;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
        }

        /* PREDICTIVE ANALYTICS */
        .predictive-tab {
          background: white;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .predictive-header {
          text-align: center;
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .predictive-header h2 {
          color: #2c3e50;
          margin: 0 0 clamp(4px, 1vw, 8px) 0;
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
        }

        .predictive-header p {
          color: #7f8c8d;
          margin: 0;
          font-size: clamp(0.8rem, 2.2vw, 0.9rem);
        }

        .prediction-cards {
          display: flex;
          flex-direction: column;
          gap: clamp(12px, 3vw, 16px);
          margin-bottom: clamp(16px, 4vw, 24px);
        }

        .prediction-card {
          background: #f8f9fa;
          padding: clamp(16px, 3vw, 20px);
          border-radius: 10px;
          text-align: center;
          border: 1px solid #e9ecef;
        }

        .prediction-card h3 {
          margin: 0 0 clamp(8px, 2vw, 12px) 0;
          color: #2c3e50;
          font-size: clamp(0.9rem, 2.5vw, 1rem);
        }

        .prediction-value {
          font-size: clamp(1.25rem, 3.5vw, 1.5rem);
          font-weight: 700;
          margin-bottom: clamp(4px, 1vw, 6px);
        }

        .prediction-value.gain {
          color: #e74c3c;
        }
        .prediction-value.loss {
          color: #27ae60;
        }

        .prediction-label {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #7f8c8d;
        }

        .recommendation-text {
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #2c3e50;
          line-height: 1.4;
        }

        .empty-prediction {
          text-align: center;
          padding: clamp(40px, 10vw, 60px) clamp(16px, 4vw, 20px);
          color: #95a5a6;
        }

        .empty-prediction .empty-icon {
          font-size: clamp(2rem, 6vw, 3rem);
          margin-bottom: clamp(8px, 2vw, 12px);
          opacity: 0.5;
        }

        .prediction-info {
          background: #e3f2fd;
          padding: clamp(12px, 3vw, 16px);
          border-radius: 10px;
          border-left: 4px solid #3498db;
        }

        .prediction-info h4 {
          margin: 0 0 clamp(4px, 1vw, 6px) 0;
          color: #2c3e50;
          font-size: clamp(0.9rem, 2.5vw, 1rem);
        }

        .prediction-info p {
          margin: 0;
          color: #34495e;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          line-height: 1.4;
        }

        /* CALENDAR */
        .calendar-container {
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 2vw, 12px);
        }

        .custom-calendar {
          width: 100% !important;
          border: none !important;
          font-family: "Poppins", sans-serif !important;
          background: transparent !important;
        }

        .custom-calendar .react-calendar__tile {
          border-radius: 6px !important;
          margin: 1px !important;
          transition: all 0.3s ease !important;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem) !important;
          padding: 8px 4px !important;
        }

        .custom-calendar .react-calendar__navigation button {
          border-radius: 6px !important;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem) !important;
          transition: all 0.3s ease !important;
          padding: 8px !important;
        }

        .custom-calendar .react-calendar__navigation button:hover,
        .custom-calendar .react-calendar__tile:enabled:hover {
          background-color: #f8f9fa !important;
        }

        .calendar-legend {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          color: #2c3e50;
        }

        .color-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          display: inline-block;
        }

        .color-dot.green {
          background-color: #27ae60;
        }
        .color-dot.yellow {
          background-color: #f39c12;
        }
        .color-dot.red {
          background-color: #e74c3c;
        }

        /* FREQUENT FOODS */
        .frequent-foods-list {
          display: flex;
          flex-direction: column;
          gap: clamp(6px, 1.5vw, 8px);
        }

        .food-item {
          display: flex;
          align-items: center;
          gap: clamp(8px, 2vw, 10px);
          padding: clamp(10px, 2.5vw, 12px);
          background: #f8f9fa;
          border-radius: 8px;
          transition: background-color 0.3s ease;
        }

        .food-item:hover {
          background: #e9ecef;
        }

        .food-rank {
          background: #3498db;
          color: white;
          width: clamp(24px, 6vw, 28px);
          height: clamp(24px, 6vw, 28px);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          font-weight: 600;
          flex-shrink: 0;
        }

        .food-info {
          flex: 1;
          min-width: 0;
        }

        .food-name {
          font-weight: 600;
          color: #2c3e50;
          margin-bottom: 2px;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          word-break: break-word;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .food-count {
          font-size: clamp(0.65rem, 1.6vw, 0.7rem);
          color: #7f8c8d;
        }

        /* INSIGHTS */
        .insights-container {
          height: 100%;
        }

        .insights-content {
          display: flex;
          flex-direction: column;
          gap: clamp(8px, 2vw, 12px);
        }

        .insight-section h4,
        .recommendation-section h4 {
          color: #2c3e50;
          margin: 0 0 clamp(6px, 1.5vw, 8px) 0;
          font-size: clamp(0.8rem, 2.2vw, 0.85rem);
          font-weight: 600;
        }

        .insight-item,
        .recommendation-item {
          padding: clamp(8px, 2vw, 10px) clamp(10px, 2.5vw, 12px);
          margin-bottom: clamp(4px, 1vw, 6px);
          border-radius: 6px;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
          line-height: 1.4;
        }

        .insight-item {
          background: #fff3cd;
          border-left: 3px solid #f39c12;
          color: #856404;
        }

        .recommendation-item {
          background: #d1ecf1;
          border-left: 3px solid #17a2b8;
          color: #0c5460;
        }

        /* EMPTY STATES */
        .empty-state {
          text-align: center;
          padding: clamp(20px, 5vw, 30px) clamp(12px, 3vw, 16px);
          color: #95a5a6;
        }

        .empty-icon {
          font-size: clamp(1.5rem, 4vw, 2rem);
          margin-bottom: clamp(6px, 1.5vw, 8px);
          opacity: 0.5;
        }

        .empty-state p {
          margin: 0;
          font-style: italic;
          font-size: clamp(0.7rem, 1.8vw, 0.75rem);
        }

        /* CALENDAR COLOR CLASSES */
        .calorie-red {
          background-color: #e74c3c !important;
          color: white !important;
          border-radius: 50% !important;
        }

        .calorie-green {
          background-color: #27ae60 !important;
          color: white !important;
          border-radius: 50% !important;
        }

        .calorie-yellow {
          background-color: #f39c12 !important;
          color: white !important;
          border-radius: 50% !important;
        }

        /* RESPONSIVE DESIGN */
        @media (min-width: 768px) {
          .analytics-tabs {
            grid-template-columns: repeat(4, 1fr);
          }

          .main-stats-grid {
            grid-template-columns: repeat(4, 1fr);
          }

          .chart-row:last-child {
            flex-direction: row;
          }

          .chart-row:last-child .chart-card {
            flex: 1;
          }

          .bottom-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
          }

          .goals-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
          }

          .report-stats-grid {
            grid-template-columns: repeat(4, 1fr);
          }

          .report-details {
            flex-direction: row;
          }

          .prediction-cards {
            flex-direction: row;
          }

          .water-controls {
            grid-template-columns: repeat(4, 1fr);
          }

          .calendar-legend {
            flex-direction: row;
            justify-content: center;
          }
        }

        @media (min-width: 1024px) {
          .main-stats-grid {
            gap: 16px;
          }

          .stat-card {
            padding: 20px;
          }

          .stat-value {
            font-size: 1.75rem;
          }

          .chart-wrapper {
            height: 300px;
          }
        }

        @media (max-width: 480px) {
          .analytics-header {
            flex-direction: column;
            align-items: stretch;
          }

          .date-display {
            text-align: center;
          }

          .user-profile-info {
            justify-content: center;
          }
        }

        @media (max-width: 360px) {
          .main-stats-grid {
            grid-template-columns: 1fr;
          }

          .report-stats-grid {
            grid-template-columns: 1fr;
          }

          .analytics-tabs {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Analytics;
