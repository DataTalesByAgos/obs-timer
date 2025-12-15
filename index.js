document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const hasDuration = urlParams.has('duration');

    const configView = document.getElementById('config-view');
    const widgetView = document.getElementById('widget-view');

    if (hasDuration) {
        // --- WIDGET MODE ---
        // Hide config, show widget
        configView.style.display = 'none';
        widgetView.style.display = 'block'; // Block ensures it takes space

        // Center the widget on the screen (since body has flex in JS logic below or CSS)
        // Actually, let's apply the centering style to body for widget mode too
        document.body.style.display = 'flex';
        document.body.style.justifyContent = 'center';
        document.body.style.alignItems = 'center';
        document.body.style.height = '100vh';

        startWidget(urlParams);
    } else {
        // --- CONFIG MODE ---
        // Add class for styling background
        document.body.classList.add('config-mode');

        configView.style.display = 'block';
        widgetView.style.display = 'none';

        initConfiguration();
    }
});

function initConfiguration() {
    const generateBtn = document.getElementById('generate-btn');
    const durationInput = document.getElementById('duration-input');
    const resultArea = document.getElementById('result-area');
    const urlOutput = document.getElementById('url-output');
    const copyBtn = document.getElementById('copy-btn');

    generateBtn.addEventListener('click', () => {
        const seconds = durationInput.value;
        if (!seconds || seconds <= 0) return;

        // Construct URL
        const baseUrl = window.location.href.split('?')[0];
        const generatedUrl = `${baseUrl}?duration=${seconds}`;

        urlOutput.value = generatedUrl;
        resultArea.classList.remove('hidden');
    });

    copyBtn.addEventListener('click', () => {
        urlOutput.select();
        document.execCommand('copy'); // Fallback or use Clipboard API

        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => {
            copyBtn.textContent = originalText;
        }, 2000);
    });
}

function startWidget(urlParams) {
    const circle = document.querySelector('.progress-ring__circle');
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;

    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = 0; // Start full

    const duration = parseInt(urlParams.get('duration')) || 60;

    let timeLeft = duration;

    const showText = urlParams.get('text') !== 'false';
    const timeDisplay = document.getElementById('time-display');
    if (!showText) {
        timeDisplay.style.display = 'none';
    } else {
        timeDisplay.textContent = duration; // Start with initial value
    }

    function setProgress(percent) {
        const offset = circumference - (percent / 100) * circumference;
        circle.style.strokeDashoffset = offset;
    }

    const intervalTime = 100;

    // We want to calculate steps based on time passed to avoid drift
    const startTime = Date.now();
    const endTime = startTime + (duration * 1000);

    const timer = setInterval(() => {
        const now = Date.now();
        const remaingMs = Math.max(0, endTime - now);
        timeLeft = remaingMs / 1000;

        // Percentage
        const totalMs = duration * 1000;
        const percent = (remaingMs / totalMs) * 100;

        setProgress(percent);

        if (showText) {
            timeDisplay.textContent = Math.ceil(timeLeft);
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            setProgress(0);
            if (showText) timeDisplay.textContent = "0";
        }
    }, intervalTime);
}
