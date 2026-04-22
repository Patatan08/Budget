<?php
header('Content-Type: application/json');
require_once 'config.php';
$stmt = $pdo->query("SELECT miesieczny_budzet FROM budzet WHERE id = 1");
$budzet = $stmt->fetch(PDO::FETCH_ASSOC);

if ($budzet) {
    echo json_encode(['budzet' => floatval($budzet['miesieczny_budzet'])]);
} else {
    echo json_encode(['budzet' => 0]);
}
?>