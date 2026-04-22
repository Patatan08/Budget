<?php
header('Content-Type: application/json');
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['budzet'])) {
    $budzet = floatval($data['budzet']);
    
    $stmt = $pdo->query("SELECT COUNT(*) as count FROM budzet");
    $result = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($result['count'] > 0) {
        $stmt = $pdo->prepare("UPDATE budzet SET miesieczny_budzet = ? WHERE id = 1");
        $stmt->execute([$budzet]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO budzet (miesieczny_budzet) VALUES (?)");
        $stmt->execute([$budzet]);
    }
    
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'error' => 'Brak wymaganych danych']);
}
?>