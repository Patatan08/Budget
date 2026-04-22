<?php
echo "<h2>Test połączenia z bazą danych</h2>";
try {
    $pdo = new PDO("mysql:host=localhost;charset=utf8mb4", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ Połączenie z MySQL działa!<br>";
} catch(PDOException $e) {
    echo "❌ Błąd połączenia z MySQL: " . $e->getMessage() . "<br>";
}
try {
    $pdo = new PDO("mysql:host=localhost;charset=utf8mb4", "root", "");
    $stmt = $pdo->query("SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = 'budget'");
    if ($stmt->fetch()) {
        echo "✅ Baza danych 'budget' istnieje!<br>";
    } else {
        echo "❌ Baza danych 'budget' NIE istnieje! Utwórz ją w phpMyAdmin.<br>";
    }
} catch(PDOException $e) {
    echo "❌ Błąd: " . $e->getMessage() . "<br>";
}
try {
    $pdo = new PDO("mysql:host=localhost;dbname=budget;charset=utf8mb4", "root", "");
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    echo "✅ Połączenie z bazą 'budget' działa!<br>";
    $tables = ['budzet', 'transakcje'];
    foreach ($tables as $table) {
        $result = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($result->rowCount() > 0) {
            echo "✅ Tabela '$table' istnieje!<br>";
        } else {
            echo "❌ Tabela '$table' NIE istnieje! Uruchom skrypt SQL.<br>";
        }
    }
    $stmt = $pdo->query("SELECT * FROM budzet WHERE id = 1");
    $budget = $stmt->fetch();
    if ($budget) {
        echo "✅ Budżet odczytany: " . $budget['miesieczny_budzet'] . "<br>";
    } else {
        echo "⚠️ Brak rekordu budżetu (zostanie utworzony automatycznie)<br>";
    }
    
} catch(PDOException $e) {
    echo "❌ Błąd połączenia z bazą 'budget': " . $e->getMessage() . "<br>";
}
?>