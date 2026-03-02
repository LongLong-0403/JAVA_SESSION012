const students = [
    { id: "SD01", name: "Nguyen Van An", age: 20, gpa: 8.5, status: "active" },
    { id: "SD02", name: "Tran Thi Binh", age: 22, gpa: 7.2, status: "active" },
    { id: "SD03", name: "Le Minh Cuong", age: 19, gpa: 9.1, status: "inactive" },
    { id: "SD04", name: "Pham Thu Dung", age: 24, gpa: 6.8, status: "active" },
    { id: "SD05", name: "Hoang Gia Huy", age: 21, gpa: 8.0, status: "inactive" }
];

let choice;

do {
    choice = +prompt(`==== STUDENT MANAGER ADVANCED ====

1.Create Student
2.Update Student
3.Soft Delete Student
4.Restore Student
5.View Students
6.Analytics Dashboard
7.Exit
`);

    switch (choice) {
        case 1:
            createNewStudent();
            break;
        case 2:
            updateStudent();
            break;
        case 3:
            deleteStudent();
            break;
        case 4:
            restoreStudent();
            break;
        case 5:
            viewStudents();
            break;
        case 6: 
            analyticsDashboard();
            break ; 
        case 7: 
            alert("Bạn đã thoát chương trình thành công !!!"); 
            break; 
        default:
            alert("Vui lòng nhập lại dữ liệu!!!"); 
            break;
    }

} while (choice !== 7);



// ================= CREATE CASE 1=================

function createNewStudent() {

    let newId, newName, newAge, newGpa, newStatus;

    do {
        newId = prompt("Nhập ID (VD: SD06)");
        if (!newId) alert("Không được để trống");
        else if (students.some(function(s){ return s.id === newId; }))
            alert("ID đã tồn tại");
    } while (!newId || students.some(function(s){ return s.id === newId; }));

    do {
        newName = prompt("Nhập tên");
        if (!newName) alert("Không được để trống");
    } while (!newName);

    do {
        newAge = +prompt("Nhập tuổi [16-60]");
        if (isNaN(newAge) || newAge < 16 || newAge > 60)
            alert("Tuổi không hợp lệ");
    } while (isNaN(newAge) || newAge < 16 || newAge > 60);

    do {
        newGpa = parseFloat(prompt("Nhập GPA [0-10]"));
        if (isNaN(newGpa) || newGpa < 0 || newGpa > 10)
            alert("GPA không hợp lệ");
    } while (isNaN(newGpa) || newGpa < 0 || newGpa > 10);

    do {
        newStatus = prompt("Nhập trạng thái (active/inactive)");
        if (!newStatus || (newStatus !== "active" && newStatus !== "inactive"))
            alert("Chỉ được nhập active hoặc inactive");
    } while (!newStatus || (newStatus !== "active" && newStatus !== "inactive"));

    students.push({
        id: newId,
        name: newName,
        age: newAge,
        gpa: newGpa,
        status: newStatus
    });

    alert("Thêm sinh viên thành công!");
}



// ================= UPDATE CASE 2 =================

function updateStudent() {

    let id = prompt("Nhập ID cần cập nhật");
    let index = students.findIndex(function(s){ return s.id === id; });

    if (index === -1) {
        alert("Không tìm thấy sinh viên");
        return;
    }

    students[index].name = prompt("Tên mới") || students[index].name;
    students[index].age = +prompt("Tuổi mới") || students[index].age;
    students[index].gpa = parseFloat(prompt("GPA mới")) || students[index].gpa;

    let newStatus = prompt("Trạng thái mới (active/inactive)");
    if (newStatus === "active" || newStatus === "inactive") {
        students[index].status = newStatus;
    }

    alert("Cập nhật thành công!");
}



// ================= SOFT DELETE CASE 3 =================

function deleteStudent() {

    let id = prompt("Nhập ID cần xóa");
    let student = students.find(function(s){ return s.id === id; });

    if (!student) {
        alert("Không tìm thấy sinh viên");
        return;
    }

    if (student.status === "inactive") {
        alert("Sinh viên đã inactive");
        return;
    }

    if (confirm("Bạn có chắc muốn soft delete?")) {
        student.status = "inactive";
        student.deletedAt = new Date();
        alert("Soft delete thành công!");
    }
}



// ================= RESTORE CASE 4 =================

function restoreStudent() {

    let id = prompt("Nhập ID cần phục hồi");
    let student = students.find(function(s){ return s.id === id; });

    if (!student) {
        alert("Không tìm thấy sinh viên");
        return;
    }

    if (student.status === "active") {
        alert("Sinh viên đã active");
        return;
    }

    student.status = "active";
    delete student.deletedAt;

    alert("Restore thành công!");
}



// ================= CASE 5: VIEW (DATA PIPELINE) =================

function viewStudents() {

    let keyword = prompt("Search theo tên (Enter bỏ qua)") || "";
    let status = prompt("Filter (active/inactive) - Enter bỏ qua") || "";
    let sortOrder = prompt("Sort GPA (asc/desc) - Enter bỏ qua") || "";
    let pageSize = +prompt("Số bản ghi mỗi trang") || 2;

    let searched = searchModule(students, keyword);
    let filtered = filterModule(searched, status);
    let sorted = sortModule(filtered, sortOrder);

    let pageNumber = 1;
    let action;

    do {

        let paginated = paginationModule(sorted, pageSize, pageNumber);

        console.clear();
        console.log("===== STUDENT LIST =====");
        console.log("Trang: " + paginated.currentPage + "/" + paginated.totalPages);
        console.log("Tổng bản ghi: " + paginated.totalRecords);
        console.table(paginated.pageData);

        action = prompt("next | prev | first | last | exit");

        if (action === "next" && pageNumber < paginated.totalPages) pageNumber++;
        if (action === "prev" && pageNumber > 1) pageNumber--;
        if (action === "first") pageNumber = 1;
        if (action === "last") pageNumber = paginated.totalPages;

    } while (action !== "exit");
}



// ================= PIPELINE MODULES  =================

function searchModule(data, keyword) {

    if (!keyword) return data.slice();

    keyword = keyword.toLowerCase();

    return data.filter(function(s){
        return s.name.toLowerCase().includes(keyword);
    });
}


function filterModule(data, status) {

    if (!status) return data.slice();

    return data.filter(function(s){
        return s.status === status;
    });
}


function sortModule(data, sortOrder) {

    let cloned = data.slice();

    if (sortOrder === "asc") {
        cloned.sort(function(a,b){ return a.gpa - b.gpa; });
    }

    if (sortOrder === "desc") {
        cloned.sort(function(a,b){ return b.gpa - a.gpa; });
    }

    return cloned;
}


function paginationModule(data, pageSize, pageNumber) {

    let totalRecords = data.length;
    let totalPages = Math.ceil(totalRecords / pageSize);
    if (totalPages === 0) totalPages = 1;

    if (pageNumber < 1) pageNumber = 1;
    if (pageNumber > totalPages) pageNumber = totalPages;

    let start = (pageNumber - 1) * pageSize;
    let end = start + pageSize;

    return {
        pageData: data.slice(start, end),
        currentPage: pageNumber,
        totalPages: totalPages,
        totalRecords: totalRecords
    };
}

//================== CASE 6 ==================

function analyticsDashboard() {

    console.clear();
    console.log("===== ANALYTICS DASHBOARD =====");

    dashboardOverview();
    gpaMetrics();
    leaderboard();
    riskReport();
    academicDistribution();

    alert("Xem kết quả ở Console");
}

function dashboardOverview() {

    let overview = students.reduce(function(acc, student){

        acc.total++;

        if (student.status === "active") acc.active++;
        if (student.status === "inactive") acc.inactive++;

        return acc;

    }, { total: 0, active: 0, inactive: 0 });

    let activePercent = (overview.active / overview.total * 100).toFixed(2);
    let inactivePercent = (overview.inactive / overview.total * 100).toFixed(2);

    console.log("---- OVERVIEW ----");
    console.log("Tổng sinh viên:", overview.total);
    console.log("Active:", overview.active);
    console.log("Inactive:", overview.inactive);
    console.log("Tỷ lệ Active:", activePercent + "%");
    console.log("Tỷ lệ Inactive:", inactivePercent + "%");
}

function gpaMetrics() {

    let result = students.reduce(function(acc, student){

        acc.totalGpa += student.gpa;
        acc.count++;

        if (student.status === "active") {
            acc.activeGpa += student.gpa;
            acc.activeCount++;
        }

        if (student.status === "inactive") {
            acc.inactiveGpa += student.gpa;
            acc.inactiveCount++;
        }

        return acc;

    }, {
        totalGpa: 0,
        count: 0,
        activeGpa: 0,
        activeCount: 0,
        inactiveGpa: 0,
        inactiveCount: 0
    });

    console.log("---- GPA METRICS ----");
    console.log("GPA trung bình toàn hệ thống:",
        (result.totalGpa / result.count).toFixed(2));

    if (result.activeCount > 0)
        console.log("GPA trung bình Active:",
            (result.activeGpa / result.activeCount).toFixed(2));

    if (result.inactiveCount > 0)
        console.log("GPA trung bình Inactive:",
            (result.inactiveGpa / result.inactiveCount).toFixed(2));
}

function riskReport() {

    let risk = students.reduce(function(acc, student){

        if (student.gpa === 0) {
            acc.zeroGpa.push(student);
        }

        if (student.gpa < 3.0) {
            acc.lowGpa.push(student);
        }

        return acc;

    }, { zeroGpa: [], lowGpa: [] });

    console.log("---- RISK REPORT ----");
    console.log("Danh sách GPA = 0:");
    console.table(risk.zeroGpa);

    console.log("Danh sách GPA < 3.0:");
    console.table(risk.lowGpa);

    console.log("Tổng sinh viên có nguy cơ:", risk.lowGpa.length);
}