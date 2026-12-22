const PASS_MARK = 40;

const generateButton = document.getElementById("generateButton");
const resetButton = document.getElementById("resetButton");
const resultSection = document.getElementById("resultSection");
const marksTableBody = document.querySelector("#marksTable tbody");
const resultTableBody = document.getElementById("resultTableBody");

generateButton.addEventListener("click", generateResult);
resetButton.addEventListener("click", resetForm);

function generateResult() {
    const studentName = document.getElementById("studentName").value.trim();
    const rollNumber = document.getElementById("rollNumber").value.trim();
    const course = document.getElementById("course").value;
    const semester = document.getElementById("semester").value;

    if (studentName === "" || rollNumber === "") {
        alert("Please enter the student name and roll number.");
        return;
    }

    const subjectRows = marksTableBody.querySelectorAll("tr");
    const results = [];
    let totalMarks = 0;
    let allMarksAreValid = true;

    subjectRows.forEach((row) => {
        const subject = row.cells[0].textContent.trim();
        const maximumMarks = Number(row.cells[1].textContent);
        const marksInput = row.querySelector(".mark-input");
        const marksText = marksInput.value.trim();
        const marks = Number(marksText);

        if (
            marksText === "" ||
            Number.isNaN(marks) ||
            marks < 0 ||
            marks > maximumMarks
        ) {
            allMarksAreValid = false;
            marksInput.classList.add("invalid-input");
            return;
        }

        marksInput.classList.remove("invalid-input");

        const subjectPercentage = (marks / maximumMarks) * 100;
        const passed = marks >= PASS_MARK;

        results.push({
            subject,
            maximumMarks,
            marks,
            percentage: subjectPercentage,
            passed,
            grade: calculateGrade(subjectPercentage, passed)
        });

        totalMarks += marks;
    });

    if (!allMarksAreValid) {
        alert("Please enter valid marks between 0 and 100 for every subject.");
        return;
    }

    displayResult({
        studentName,
        rollNumber,
        course,
        semester,
        results,
        totalMarks
    });
}

function displayResult(studentData) {
    const {
        studentName,
        rollNumber,
        course,
        semester,
        results,
        totalMarks
    } = studentData;

    resultTableBody.innerHTML = "";

    const failedSubjects = results.filter((result) => !result.passed);
    const passedSubjects = results.filter((result) => result.passed);

    const maximumTotal = results.reduce(
        (sum, result) => sum + result.maximumMarks,
        0
    );

    const overallPercentage = (totalMarks / maximumTotal) * 100;

    results.forEach((result) => {
        const row = document.createElement("tr");
        row.className = result.passed ? "pass-row" : "fail-row";

        const statusClass = result.passed ? "pass-badge" : "fail-badge";
        const statusText = result.passed ? "PASS" : "FAIL";

        row.innerHTML = `
            <td>${escapeHTML(result.subject)}</td>
            <td>${result.marks} / ${result.maximumMarks}</td>
            <td>${result.percentage.toFixed(2)}%</td>
            <td>${result.grade}</td>
            <td>
                <span class="status-badge ${statusClass}">
                    ${statusText}
                </span>
            </td>
        `;

        resultTableBody.appendChild(row);
    });

    document.getElementById("resultStudentDetails").textContent =
        `${studentName} | ${rollNumber} | ${course} | ${semester}`;

    document.getElementById("totalMarks").textContent =
        `${totalMarks} / ${maximumTotal}`;

    document.getElementById("percentage").textContent =
        `${overallPercentage.toFixed(2)}%`;

    document.getElementById("passedCount").textContent =
        passedSubjects.length;

    document.getElementById("failedCount").textContent =
        failedSubjects.length;

    updateOverallStatus(failedSubjects.length);
    updateFailedSubjects(failedSubjects);

    resultSection.classList.remove("hidden");
    resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function calculateGrade(percentage, passed) {
    if (!passed) {
        return "F";
    }

    if (percentage >= 90) {
        return "A+";
    }

    if (percentage >= 80) {
        return "A";
    }

    if (percentage >= 70) {
        return "B";
    }

    if (percentage >= 60) {
        return "C";
    }

    if (percentage >= 50) {
        return "D";
    }

    return "E";
}

function updateOverallStatus(failedCount) {
    const overallStatus = document.getElementById("overallStatus");

    overallStatus.className = "overall-status";

    if (failedCount === 0) {
        overallStatus.textContent = "OVERALL PASS";
        overallStatus.classList.add("pass-badge");
    } else {
        overallStatus.textContent = "OVERALL FAIL";
        overallStatus.classList.add("fail-badge");
    }
}

function updateFailedSubjects(failedSubjects) {
    const failedSubjectsBox =
        document.getElementById("failedSubjectsBox");

    const failedSubjectsList =
        document.getElementById("failedSubjectsList");

    const successMessage =
        document.getElementById("successMessage");

    failedSubjectsList.innerHTML = "";

    if (failedSubjects.length === 0) {
        failedSubjectsBox.classList.add("hidden");
        successMessage.classList.remove("hidden");
        return;
    }

    successMessage.classList.add("hidden");
    failedSubjectsBox.classList.remove("hidden");

    failedSubjects.forEach((result) => {
        const listItem = document.createElement("li");

        listItem.textContent =
            `${result.subject}: ${result.marks}/${result.maximumMarks} ` +
            `(${result.percentage.toFixed(2)}%)`;

        failedSubjectsList.appendChild(listItem);
    });
}

function resetForm() {
    document.getElementById("studentName").value = "";
    document.getElementById("rollNumber").value = "";
    document.getElementById("course").selectedIndex = 0;
    document.getElementById("semester").selectedIndex = 0;

    document.querySelectorAll(".mark-input").forEach((input) => {
        input.value = "";
        input.classList.remove("invalid-input");
    });

    resultTableBody.innerHTML = "";
    resultSection.classList.add("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function escapeHTML(text) {
    const temporaryElement = document.createElement("div");
    temporaryElement.textContent = text;
    return temporaryElement.innerHTML;
}
