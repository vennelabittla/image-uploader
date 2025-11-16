<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=utf-8");

// Database connection parameters (XAMPP default)
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "imguploader";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode([
        "success" => false, 
        "message" => "Connection failed: " . $conn->connect_error
    ]));
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Retrieve by name or address
    $name = $_GET['name'] ?? '';
    $address = $_GET['address'] ?? '';

    // Prepare SQL query
    if (!empty($name)) {
        $sql = "SELECT * FROM images WHERE name LIKE ?";
        $stmt = $conn->prepare($sql);
        $likeName = "%$name%";
        $stmt->bind_param("s", $likeName);
    } elseif (!empty($address)) {
        $sql = "SELECT * FROM images WHERE address LIKE ?";
        $stmt = $conn->prepare($sql);
        $likeAddress = "%$address%";
        $stmt->bind_param("s", $likeAddress);
    } else {
        echo json_encode([
            "success" => false, 
            "message" => "No search criteria provided"
        ]);
        exit;
    }

    $stmt->execute();
    $result = $stmt->get_result();

    $images = [];
    while ($row = $result->fetch_assoc()) {
        // Convert file path to a web-accessible URL
        $row['file_url'] = 'http://localhost/imgupload/image-upload-app/backend/' . $row['file_path'];
        $images[] = $row;
    }

    echo json_encode([
        "success" => true, 
        "images" => $images
    ]);

    $stmt->close();
}

$conn->close();
?>