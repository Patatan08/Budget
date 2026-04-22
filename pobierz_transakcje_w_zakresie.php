<?php
header('Content-Type: application/json');
require_once 'config.php';

$from = isset($_GET['from']) ? $_GET['from'] : date('Y-m-01');
$to = isset($_GET['to']) ? $_GET['to'] : date('Y-m-t');

$stmt = $pdo->prepare("
    SELECT * FROM transakcje 
    WHERE data_transakcji BETWEEN ? AND ?
    ORDER BY data_transakcji DESC, id DESC
");
$stmt->execute([$from, $to]);
$transakcje = $stmt->fetchAll();

foreach ($transakcje as &$t) {
    $t['kwota'] = floatval($t['kwota']);
}

echo json_encode($transakcje);
?>