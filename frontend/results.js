
const resultsContent = document.getElementById("resultsContent");

function loadResults() {

    const results = JSON.parse(
        localStorage.getItem("lifehubResults") || "[]"
    );

    const totalExams = results.length;

    const totalMarks = results.reduce(
        (sum, result) => sum + Number(result.score || 0), 0
    );

    const average = totalExams > 0
        ? results.reduce(
            (sum, result) => sum + Number(result.percentage || 0), 0
        ) / totalExams
        : 0;

    document.getElementById("totalExams").textContent = totalExams;

    document.getElementById("totalMarks").textContent = totalMarks;

    document.getElementById("averagePercentage").textContent =
        average.toFixed(2) + "%";

    if (totalExams === 0) {
        resultsContent.innerHTML =
            '<p class="empty">No exam results available. Take an exam first!</p>';
        return;
    }

    const table = document.createElement("table");

    table.innerHTML = `
        <thead>
            <tr>
                <th>Subject</th>
                <th>Score</th>
                <th>Total</th>
                <th>Percentage</th>
                <th>Date</th>
                <th>Action</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");

    results.forEach((result, index) => {

        const row = document.createElement("tr");

        const values = [
            String(result.subject || "").toUpperCase(),
            String(result.score ?? 0),
            String(result.total ?? 0),
            Number(result.percentage || 0).toFixed(2) + "%",
            String(result.date || "")
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function () {
            deleteResult(index);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        tbody.appendChild(row);
    });

    resultsContent.replaceChildren(table);
}

function deleteResult(index) {

    if (!confirm("Are you sure you want to delete this result?")) {
        return;
    }

    const results = JSON.parse(
        localStorage.getItem("lifehubResults") || "[]"
    );

    results.splice(index, 1);

    localStorage.setItem("lifehubResults", JSON.stringify(results));

    loadResults();
}

document.addEventListener("DOMContentLoaded", loadResults);
