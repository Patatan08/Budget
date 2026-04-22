<?php
header('Content-Type: application/json');
require_once 'config.php';

$stmt = $pdo->query("SELECT miesieczny_budzet FROM budzet WHERE id = 1");
$budzet_row = $stmt->fetch(PDO::FETCH_ASSOC);
$budzet = $budzet_row ? floatval($budzet_row['miesieczny_budzet']) : 0;
$stmt = $pdo->query("SELECT COALESCE(SUM(kwota), 0) as suma FROM transakcje WHERE typ = 'wydatek'");
$wydatki = floatval($stmt->fetch(PDO::FETCH_ASSOC)['suma']);

$stmt = $pdo->query("SELECT COALESCE(SUM(kwota), 0) as suma FROM transakcje WHERE typ = 'przychod'");
$przychody = floatval($stmt->fetch(PDO::FETCH_ASSOC)['suma']);

$pozostalo = $budzet - $wydatki;
$procent_wykorzystania = $budzet > 0 ? round(($wydatki / $budzet) * 100, 1) : 0;

echo json_encode([
    'budzet' => $budzet,
    'wydatki' => $wydatki,
    'przychody' => $przychody,
    'pozostalo' => $pozostalo,
    'procent_wykorzystania' => $procent_wykorzystania
]);
?>