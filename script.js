// --- Attendance Calculator ---
function calculateAttendance() {
    const totalInput = document.getElementById('total-classes').value;
    const attendedInput = document.getElementById('attended-classes').value;
    const resultDiv = document.getElementById('attendance-result');

    const total = parseInt(totalInput);
    const attended = parseInt(attendedInput);

    // Validate
    if (isNaN(total) || isNaN(attended) || total < 0 || attended < 0) {
        showResult(resultDiv, 'Please enter valid non-negative numbers.', 'danger');
        return;
    }
    if (attended > total) {
        showResult(resultDiv, 'Attended classes cannot be greater than total classes.', 'danger');
        return;
    }
    if (total === 0) {
        showResult(resultDiv, 'Total classes cannot be zero.', 'danger');
        return;
    }

    const percentage = Number(((attended / total) * 100).toFixed(2));
    let message = `Current Attendance: <strong>${percentage}%</strong><br><br>`;

    let state = 'success';
    if (percentage < 80) {
        state = 'danger';
        // Formula to find required consecutive classes (x) to hit 80%:
        // x = (0.80*total - attended) / 0.20
        const needed80 = Math.ceil((0.80 * total - attended) / 0.20);
        message += `Action required: You need to attend <strong>${needed80}</strong> more consecutive classes to reach the 80% exam requirement.`;
    } else if (percentage < 90) {
        state = 'success';
        message += `Good standing: You are above 80%! You are perfectly safe for the exam.`;
        triggerCelebration();
    } else if (percentage < 100) {
        state = 'success';
        message += `Excellent! Your attendance is incredibly high. Keep up the phenomenal work!`;
        triggerCelebration();
    } else {
        state = 'success';
        message += `Outstanding! Perfect 100% attendance. You are an absolute legend!`;
        triggerCelebration();
    }

    if (window.saveDataToFirebase) {
        window.saveDataToFirebase("attendance-history", {
            totalClasses: total,
            attendedClasses: attended,
            percentage: percentage
        });
    }

    showResult(resultDiv, message, state);
}

// --- CGPA Calculator (SIMATS Style) ---
function calculateSIMATSCGPA() {
    const resultDiv = document.getElementById('cgpa-result');

    // SIMATS Grade Points
    const gradePoints = {
        's': 10,
        'a': 9,
        'b': 8,
        'c': 7,
        'd': 6,
        'e': 5
    };

    let totalSubjects = 0;
    let totalScore = 0;

    for (const [grade, points] of Object.entries(gradePoints)) {
        const inputElement = document.getElementById(`grade-${grade}`);
        const count = parseInt(inputElement.value);

        if (!isNaN(count) && count > 0) {
            totalSubjects += count;
            totalScore += (count * points);
        } else if (count < 0) {
            showResult(resultDiv, 'Subject count cannot be negative.', 'danger');
            return;
        }
    }

    if (totalSubjects === 0) {
        showResult(resultDiv, 'Please enter the number of subjects for your grades to calculate CGPA.', 'warning');
        return;
    }

    const cgpa = (totalScore / totalSubjects).toFixed(2);
    let state = cgpa >= 8.5 ? 'success' : (cgpa >= 7 ? 'warning' : 'danger');

    let message = `Result:<br><br>`;
    message += `Total Subjects: <strong>${totalSubjects}</strong><br>`;
    message += `Your Academic CGPA is: <strong>${cgpa}</strong> out of 10`;

    if (window.saveDataToFirebase) {
        window.saveDataToFirebase("cgpa-history", {
            totalSubjects: totalSubjects,
            cgpa: parseFloat(cgpa)
        });
    }

    showResult(resultDiv, message, state);
}

function resetCGPA() {
    const grades = ['s', 'a', 'b', 'c', 'd', 'e'];
    grades.forEach(grade => {
        document.getElementById(`grade-${grade}`).value = '0';
    });

    const resultDiv = document.getElementById('cgpa-result');
    resultDiv.style.display = 'none';
}

// --- 100-Year Calendar ---
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function initCalendar() {
    const monthSelect = document.getElementById('month-select');
    const yearSelect = document.getElementById('year-select');

    // Populate months
    monthNames.forEach((month, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = month;
        monthSelect.appendChild(option);
    });

    // Populate years (2000-2100)
    for (let y = 2000; y <= 2100; y++) {
        const option = document.createElement('option');
        option.value = y;
        option.textContent = y;
        yearSelect.appendChild(option);
    }

    // Set current date
    const today = new Date();
    let cY = today.getFullYear();
    // bounds check if current year isn't 2000-2100
    if (cY < 2000) cY = 2000;
    if (cY > 2100) cY = 2100;

    monthSelect.value = today.getMonth();
    yearSelect.value = cY;

    generateCalendar();
}

function generateCalendar() {
    const month = parseInt(document.getElementById('month-select').value);
    const year = parseInt(document.getElementById('year-select').value);
    const datesContainer = document.getElementById('calendar-dates');
    datesContainer.innerHTML = '';

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const today = new Date();
    const isCurrentMonth = (today.getMonth() === month && today.getFullYear() === year);

    // Empty cells for offset alignment at start of month
    for (let i = 0; i < firstDay; i++) {
        const cell = document.createElement('div');
        cell.className = 'date-cell empty';
        datesContainer.appendChild(cell);
    }

    // Actual Days
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement('div');
        cell.className = 'date-cell';
        cell.textContent = day;
        // highlight today's date
        if (isCurrentMonth && day === today.getDate()) {
            cell.classList.add('today');
            cell.title = "Today";
        }

        // simple bobbing delay for staggered animation on render
        cell.style.animation = `driftIn 0.3s ease forwards`;
        cell.style.opacity = '0';
        cell.style.animationDelay = `${(firstDay + day) * 10}ms`;

        datesContainer.appendChild(cell);
    }
}

// --- Age Calculator ---
function calculateAge() {
    const d = parseInt(document.getElementById('dob-day').value);
    const m = parseInt(document.getElementById('dob-month').value);
    const y = parseInt(document.getElementById('dob-year').value);
    const resultDiv = document.getElementById('age-result');

    if (isNaN(d) || isNaN(m) || isNaN(y) || d < 1 || d > 31 || m < 1 || m > 12 || y < 1900) {
        showResult(resultDiv, 'Please enter a valid complete date of birth.', 'danger');
        return;
    }

    const dob = new Date(y, m - 1, d);

    // Check if valid date mapping (e.g., JS handles Feb 30 as Mar 2, so this checks if the day shifted)
    if (dob.getDate() !== d || dob.getMonth() !== (m - 1) || dob.getFullYear() !== y) {
        showResult(resultDiv, 'Invalid date logic. E.g., February 30th does not exist.', 'danger');
        return;
    }

    const today = new Date();

    // Check future date
    if (dob > today) {
        showResult(resultDiv, 'Temporal anomaly detected. Date of birth cannot be in the future.', 'warning');
        return;
    }

    // Mathematical age calculation
    let years = today.getFullYear() - dob.getFullYear();
    let months = today.getMonth() - dob.getMonth();
    let days = today.getDate() - dob.getDate();

    if (days < 0) {
        months--;
        // get days in previous month
        const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += previousMonth.getDate();
    }

    if (months < 0) {
        years--;
        months += 12;
    }

    let msg = `Chronological Age: <br><br>`;
    msg += `<strong>${years}</strong> Years, <strong>${months}</strong> Months, <strong>${days}</strong> Days.`;

    showResult(resultDiv, msg, 'success');
}

// --- UI Utility ---
function showResult(element, text, stateClasses) {
    element.style.display = 'block';

    // Force DOM reflow to restart CSS animation (slideIn)
    element.style.animation = 'none';
    element.offsetHeight; // read offsetHeight to trigger reflow
    element.style.animation = null;

    element.innerHTML = text;
    // update state classes (success, warning, danger)
    element.className = `result ${stateClasses}`;
}

// Initialize components on load
window.addEventListener('DOMContentLoaded', () => {
    initCalendar();
});

// --- Celebration Effect ---
function triggerCelebration() {
    // Check if one already exists to prevent spamming
    if (document.querySelector('.celebration-container')) return;

    const celebrationContainer = document.createElement('div');
    celebrationContainer.className = 'celebration-container';
    document.body.appendChild(celebrationContainer);

    // Create 40 floating glowing particles
    for (let i = 0; i < 40; i++) {
        const conf = document.createElement('div');
        conf.className = 'confetti';
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.animationDelay = (Math.random() * 1.5) + 's';
        conf.style.backgroundColor = ['#00f3ff', '#b026ff', '#00ff66', '#ffcc00'][Math.floor(Math.random() * 4)];
        conf.style.boxShadow = `0 0 10px ${conf.style.backgroundColor}`;
        celebrationContainer.appendChild(conf);
    }

    // Clean up after animation finishes
    setTimeout(() => {
        celebrationContainer.remove();
    }, 4500);
}
