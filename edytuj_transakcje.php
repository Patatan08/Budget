<?php
header('Content-Type: application/json');
require_once 'config.php';

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['id']) || !isset($data['typ']) || !isset($data['kwota']) || !isset($data['data_transakcji'])) {
    echo json_encode(['success' => false, 'error' => 'Brak wymaganych danych']);
    exit;
}

$id = $data['id'];
$typ = $data['typ'];
$kwota = floatval($data['kwota']);
$opis = isset($data['opis']) ? $data['opis'] : '';
$data_transakcji = $data['data_transakcji'];

$sql = "UPDATE transakcje SET typ = ?, kwota = ?, opis = ?, data_transakcji = ? WHERE id = ?";
$stmt = $pdo->prepare($sql);
$result = $stmt->execute([$typ, $kwota, $opis, $data_transakcji, $id]);

if ($result) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'error' => 'Nie udało się zaktualizować transakcji']);
}
?>