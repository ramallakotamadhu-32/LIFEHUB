
const enrolledList = document.getElementById("enrolledList");

let enrolledCourses = JSON.parse(
    localStorage.getItem("lifehubCourses") || "[]"
);

function displayCourses() {
    enrolledList.innerHTML = "";

    if (enrolledCourses.length === 0) {
        enrolledList.innerHTML = "<li>No courses enrolled yet.</li>";
        return;
    }

    enrolledCourses.forEach(course => {
        const li = document.createElement("li");
        li.textContent = course;
        enrolledList.appendChild(li);
    });
}

function enrollCourse(courseName, button) {

    if (enrolledCourses.includes(courseName)) {
        alert("You are already enrolled in this course!");
        return;
    }

    enrolledCourses.push(courseName);

    localStorage.setItem(
        "lifehubCourses",
        JSON.stringify(enrolledCourses)
    );

    button.textContent = "Enrolled ✓";
    button.disabled = true;

    displayCourses();

    alert("Successfully enrolled in " + courseName + "!");
}

document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".course button").forEach(button => {
        const courseName = button.getAttribute("onclick")
            .match(/enrollCourse\('([^']+)'/)[1];

        if (enrolledCourses.includes(courseName)) {
            button.textContent = "Enrolled ✓";
            button.disabled = true;
        }
    });

    displayCourses();
});
