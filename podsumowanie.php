<?php
header('Content-Type: application/json');
require_once 'config.php';

$miesiac = isset($_GET['miesiac']) ? $_GET['miesiac'] : date('Y-m');
$start_date = $miesiac . '-01';
$end_date = date('Y-m-t', strtotime($start_date));

$stmt = $pdo->prepare("SELECT miesieczny_budzet FROM budzet WHERE miesiac = ?");
$stmt->execute([$miesiac]);
$budzet_row = $stmt->fetch(PDO::FETCH_ASSOC);
$budzet = $budzet_row ? floatval($budzet_row['miesieczny_budzet']) : 0;

$stmt = $pdo->prepare("
    SELECT COALESCE(SUM(kwota), 0) as suma FROM transakcje 
    WHERE typ = 'wydatek' AND data_transakcji BETWEEN ? AND ?
");
$stmt->execute([$start_date, $end_date]);
$wydatki = floatval($stmt->fetch(PDO::FETCH_ASSOC)['suma']);

$stmt = $pdo->prepare("
    SELECT COALESCE(SUM(kwota), 0) as suma FROM transakcje 
    WHERE typ = 'przychod' AND data_transakcji BETWEEN ? AND ?
");
$stmt->execute([$start_date, $end_date]);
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