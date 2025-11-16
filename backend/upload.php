<?php
// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Headers for CORS and JSON response
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Content-Type: application/json; charset=utf-8");

// Log file for debugging
$logFile = 'upload_log.txt';

// Logging function
function writeLog($message) {
    global $logFile;
    $timestamp = date('[Y-m-d H:i:s] ');
    file_put_contents($logFile, $timestamp . $message . "\n", FILE_APPEND);
}

// Log script start
writeLog("Upload script started");

// Database connection parameters (XAMPP default)
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "imguploader";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    $errorMessage = "Connection failed: " . $conn->connect_error;
    writeLog($errorMessage);
    die(json_encode([
        "success" => false, 
        "message" => $errorMessage
    ]));
}

writeLog("Database connection established");

// Handle POST request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Log incoming POST data
    writeLog("Received POST data: " . print_r($_POST, true));
    writeLog("Received FILES data: " . print_r($_FILES, true));

    // Check if file was uploaded
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = 'uploads/';
        
        // Create uploads directory if it doesn't exist
        if (!is_dir($uploadDir)) {
            writeLog("Creating upload directory: $uploadDir");
            if (mkdir($uploadDir, 0777, true)) {
                writeLog("Upload directory created successfully");
            } else {
                writeLog("Failed to create upload directory");
                echo json_encode([
                    "success" => false, 
                    "message" => "Failed to create upload directory"
                ]);
                exit;
            }
        }

        // Generate unique filename
        $originalFileName = basename($_FILES['image']['name']);
        $imageName = uniqid() . '_' . $originalFileName;
        $targetFilePath = $uploadDir . $imageName;

        writeLog("Original filename: $originalFileName");
        writeLog("Generated filename: $imageName");
        writeLog("Target file path: $targetFilePath");

        // Optional name and address from form
        $customName = $_POST['name'] ?? $imageName;
        $imageAddress = $_POST['address'] ?? '';

        // Move uploaded file
        if (move_uploaded_file($_FILES['image']['tmp_name'], $targetFilePath)) {
            writeLog("File successfully moved to $targetFilePath");

            // Prepare SQL to insert image info
            $sql = "INSERT INTO images (name, file_path, address) VALUES (?, ?, ?)";
            $stmt = $conn->prepare($sql);
            
            if ($stmt === false) {
                $prepareError = "Prepare failed: " . $conn->error;
                writeLog($prepareError);
                echo json_encode([
                    "success" => false, 
                    "message" => $prepareError
                ]);
                exit;
            }

            $stmt->bind_param("sss", $customName, $targetFilePath, $imageAddress);
            
            if ($stmt->execute()) {
                writeLog("Image record inserted successfully");
                echo json_encode([
                    "success" => true, 
                    "message" => "Image uploaded successfully",
                    "imageName" => $customName,
                    "filePath" => $targetFilePath
                ]);
            } else {
                $executeError = "Execute failed: " . $stmt->error;
                writeLog($executeError);
                echo json_encode([
                    "success" => false, 
                    "message" => $executeError
                ]);
            }
            $stmt->close();
        } else {
            // Log file move failure
            $moveError = "Error moving uploaded file. PHP Error: " . 
                (function_exists('error_get_last') ? print_r(error_get_last(), true) : "Unknown error");
            writeLog($moveError);
            
            echo json_encode([
                "success" => false, 
                "message" => "Error uploading file",
                "details" => $moveError
            ]);
        }
    } else {
        // Log upload errors
        $uploadError = "No file uploaded. Error code: " . 
            (isset($_FILES['image']['error']) ? $_FILES['image']['error'] : "No error code");
        writeLog($uploadError);
        
        echo json_encode([
            "success" => false, 
            "message" => "No file uploaded",
            "error" => $uploadError
        ]);
    }
}

// Close database connection
$conn->close();
writeLog("Script execution completed");
?>