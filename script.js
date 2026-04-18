let myChart = null;
let waterIntake = parseFloat(localStorage.getItem('waterIntake')) || 0;

// 1. نظام الثيم (Dark/Light)
const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        let theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        themeToggle.innerText = theme === 'light' ? '🌞' : '🌓';
    });
}

if (localStorage.getItem('theme') === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    if (themeToggle) themeToggle.innerText = '🌞';
}

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    if (pageId === 'home') loadDashboard();
}

// 2. تشغيل الصوت
function playStatusSound(bmi) {
    let audioFile = '';
    if (bmi < 18.5) audioFile = 'الضعيف.ogg';
    else if (bmi < 25) audioFile = 'عاشت ايدك.ogg';
    else audioFile = 'السمين.ogg';

    const audio = new Audio(audioFile);
    audio.play().catch(() => console.log("Sound played after interaction"));
}

// 3. دالة الحساب والحفظ
function calculateAndSave() {
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value);
    const age = parseInt(document.getElementById('age').value);
    const goal = document.getElementById('goal').value;
    const activity = parseFloat(document.getElementById('activity').value);
    if (!weight || !height || !age) return alert("Fill everything!");
    const bmi = (weight / ((height / 100) ** 2)).toFixed(1);
    let bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    let targetCals = Math.round(bmr * activity);
    if (goal === 'cut') targetCals -= 500;
    if (goal === 'bulk') targetCals += 400;
    let history = JSON.parse(localStorage.getItem('weightHistory')) || [];
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const dateLabel = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const todayWithTime = `${dateLabel} ${timeLabel}`;

  
    history.push({ date: todayWithTime, val: weight });

 
    if (history.length > 10) history.shift();

    localStorage.setItem('fitDataPro', JSON.stringify({ 
        weight, bmi, targetCals, goal, 
        waterGoal: (weight * 0.035).toFixed(1) 
    }));
    localStorage.setItem('weightHistory', JSON.stringify(history));

    playStatusSound(bmi);
    showPage('home');
}

function loadDashboard() {
    const data = JSON.parse(localStorage.getItem('fitDataPro'));
    const history = JSON.parse(localStorage.getItem('weightHistory')) || [];
    if (!data) return;

    document.getElementById('bmiDisplay').innerText = data.bmi;
    document.getElementById('bmiStatus').innerText = data.bmi < 18.5 ? "sticy man" : data.bmi < 25 ? "هسة انت بشر طبيعي" : "Gravity's final boss 🐋";

    document.getElementById('userStats').innerHTML = `
        <p>Target: <b>${data.targetCals} kcal/b></p>
        <p>Goal: <b style="color:var(--accent)">${data.goal.toUpperCase()}</b></p>
    `;

    // الحساب التلقائي للماكروس
    const prot = Math.round(data.weight * 2);
    const fat = Math.round(data.weight * 0.8);
    const carbs = Math.max(0, Math.round((data.targetCals - (prot * 4 + fat * 9)) / 4));

    document.getElementById('macroProtein').innerText = prot;
    document.getElementById('macroCarbs').innerText = carbs;
    document.getElementById('macroFats').innerText = fat;


    setTimeout(() => {
        document.getElementById('barProtein').style.width = "85%";
        document.getElementById('barCarbs').style.width = "65%";
        document.getElementById('barFats').style.width = "45%";
    }, 400);

    document.getElementById('waterGoal').innerText = data.waterGoal;
    updateWaterUI();

    if (history.length > 0) initChart(history);
}

function addWater() { 
    waterIntake += 0.25; 
    localStorage.setItem('waterIntake', waterIntake); // حفظ كمية الماء
    updateWaterUI(); 
}

function updateWaterUI() {
    const data = JSON.parse(localStorage.getItem('fitDataPro'));
    if (!data) return;
    document.getElementById('waterCount').innerText = waterIntake.toFixed(2);
    let percent = (waterIntake / data.waterGoal) * 100;
    document.getElementById('waterProgress').style.width = Math.min(percent, 100) + "%";
}

function initChart(history) {
    const ctx = document.getElementById('progressChart').getContext('2d');
    

    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: history.map(h => h.date),
            datasets: [{
                label: 'Weight',
                data: history.map(h => h.val),
                borderColor: '#00d2ff',
                backgroundColor: 'rgba(0, 210, 255, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 3,
                pointRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } }
        }
    });
}

function resetHistory() {
    // Stage 1: The "Are you serious?" check
    if (confirm("Wait... WHAT?! Are you seriously throwing all your progress into the trash? 🗑️😭")) {
        
        // Stage 2: The "Shaming" alert
        alert("Fine! I'm deleting your dreams... Your muscles are crying right now. Hope you're happy with your lazy self! 🍕🏃‍♂️💨");

        // Stage 3: The "Drama" Effect
        document.body.style.transition = "2s";
        document.body.style.filter = "grayscale(100%) invert(1%) contrast(50%)"; // Effect of doom
        document.body.style.transform = "scale(0.9) rotate(1deg)"; // Shrinking their hopes
        
        setTimeout(() => {
            // Final Troll Message
            alert("R.I.P Progress. Generating a fresh start for a fresh potato... 🥔✨");
            
            // The Cleanse
            localStorage.clear();
            
            // Back to reality
            location.reload();
        }, 2500); 

    } else {
        // If they chickened out
        alert("Smart move, champ! I knew you weren't a quitter. Now go drink some water and stop touching this button! 💧🔥");
    }
}

window.onload = loadDashboard;


window.addEventListener('mousemove', (e) => {
    document.body.style.setProperty('--x', e.clientX + 'px');
    document.body.style.setProperty('--y', e.clientY + 'px');
});