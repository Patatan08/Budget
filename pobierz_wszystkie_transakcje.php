<?php
header('Content-Type: application/json');
require_once 'config.php';

$stmt = $pdo->query("SELECT * FROM transakcje ORDER BY data_transakcji DESC, id DESC");
$transakcje = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($transakcje as &$t) {
    $t['kwota'] = floatval($t['kwota']);
}

echo json_encode($transakcje);
?>