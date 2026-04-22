<?php
header('Content-Type: application/json');
require_once 'config.php';
if (isset($_GET['id'])) {
    $stmt = $pdo->prepare("SELECT * FROM transakcje WHERE id = ?");
    $stmt->execute([$_GET['id']]);
    $transakcja = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($transakcja) {
        $transakcja['kwota'] = floatval($transakcja['kwota']);
    }
    echo json_encode($transakcja);
    exit;
}

$stmt = $pdo->query("SELECT * FROM transakcje ORDER BY data_transakcji DESC, id DESC");
$transakcje = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($transakcje as &$t) {
    $t['kwota'] = floatval($t['kwota']);
}

echo json_encode($transakcje);
?>