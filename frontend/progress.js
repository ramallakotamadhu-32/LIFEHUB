
const courseProgress = document.getElementById("courseProgress");

let enrolledCourses = JSON.parse(
    localStorage.getItem("lifehubCourses") || "[]"
);

let progressData = JSON.parse(
    localStorage.getItem("lifehubProgress") || "{}"
);

function loadProgress() {

    enrolledCourses = JSON.parse(
        localStorage.getItem("lifehubCourses") || "[]"
    );

    progressData = JSON.parse(
        localStorage.getItem("lifehubProgress") || "{}"
    );

    courseProgress.innerHTML = "";

    const total = enrolledCourses.length;

    let completed = 0;
    let totalProgress = 0;

    if (total === 0) {
        courseProgress.innerHTML =
            '<p class="empty">Enroll in a course to start tracking progress.</p>';

        updateSummary(0, 0, 0);
        return;
    }

    enrolledCourses.forEach(function(course) {

        const progress = Number(progressData[course] || 0);

        if (progress >= 100) completed++;

        totalProgress += progress;

        const card = document.createElement("div");
        card.className = "course";

        const info = document.createElement("div");
        info.className = "course-info";

        const name = document.createElement("span");
        name.textContent = course;

        const percentage = document.createElement("span");
        percentage.textContent = progress + "%";

        info.appendChild(name);
        info.appendChild(percentage);

        const bar = document.createElement("div");
        bar.className = "progress-bar";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = progress + "%";

        bar.appendChild(fill);

        const button = document.createElement("button");
        button.className = "update-btn";
        button.textContent = progress >= 100
            ? "Completed ✓"
            : "Increase Progress +25%";

        button.disabled = progress >= 100;

        button.addEventListener("click", function() {
            increaseProgress(course);
        });

        card.appendChild(info);
        card.appendChild(bar);
        card.appendChild(button);

        courseProgress.appendChild(card);
    });

    const average = total > 0
        ? totalProgress / total
        : 0;

    updateSummary(total, completed, average);
}

function updateSummary(total, completed, average) {

    document.getElementById("totalCourses").textContent = total;

    document.getElementById("completedCourses").textContent = completed;

    document.getElementById("overallProgress").textContent =
        average.toFixed(0) + "%";
}

function increaseProgress(course) {

    const current = Number(progressData[course] || 0);

    progressData[course] = Math.min(current + 25, 100);

    localStorage.setItem(
        "lifehubProgress",
        JSON.stringify(progressData)
    );

    loadProgress();
}

document.addEventListener("DOMContentLoaded", loadProgress);