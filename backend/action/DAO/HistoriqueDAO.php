<?php
    require_once("action/DAO/Connection.php");

    class HistoriqueDAO {
        /**
         * Normalise un résultat de partie en "Victoire" ou "Défaite".
         */
        private static function normalizeResult($result) {
            if (is_bool($result)) {
                return $result ? "Victoire" : "Défaite";
            }

            if (is_int($result) || is_float($result)) {
                return $result == 1 ? "Victoire" : "Défaite";
            }

            $normalized = strtoupper(trim((string)$result));
            $winValues = ["1", "TRUE", "VICTOIRE", "WON", "LAST_GAME_WON", "WIN"];

            return in_array($normalized, $winValues, true) ? "Victoire" : "Défaite";
        }

        /**
         * Calcule les statistiques agrégées globales ou filtrées par adversaire.
         */
        private static function fetchStats(?string $adversaire = null) {
            $connection = Connection::getConnection();

            $sql = "SELECT
                        COUNT(*) AS total,
                        COALESCE(SUM(CASE WHEN result = 'Victoire' THEN 1 ELSE 0 END), 0) AS victoires,
                        COALESCE(SUM(CASE WHEN result = 'Défaite' THEN 1 ELSE 0 END), 0) AS defaites
                    FROM game_logs";

            $params = [];
            if ($adversaire !== null) {
                $sql .= " WHERE adversaire = ?";
                $params[] = $adversaire;
            }

            $statement = $connection->prepare($sql);
            $statement->execute($params);

            $row = $statement->fetch(PDO::FETCH_ASSOC);
            $total = (int)($row["total"] ?? 0);
            $victoires = (int)($row["victoires"] ?? 0);
            $defaites = (int)($row["defaites"] ?? 0);
            $tauxVictoire = $total > 0 ? round(($victoires / $total) * 100, 1) : 0.0;

            return [
                "total" => $total,
                "victoires" => $victoires,
                "defaites" => $defaites,
                "tauxVictoire" => $tauxVictoire,
            ];
        }

        /**
         * Récupère toutes les parties enregistrées.
         */
        public static function getGames() {
            $connection = Connection::getConnection();

            $statement = $connection->prepare("SELECT adversaire, result FROM game_logs");
            $statement->execute();

            return $statement->fetchAll(PDO::FETCH_ASSOC);
        }

        /**
         * Enregistre une partie contre un adversaire avec son résultat normalisé.
         */
        public static function addGame($adversaire, $result) {
            $cleanAdversaire = trim((string)$adversaire);
            if ($cleanAdversaire === "") {
                return false;
            }

            $connection = Connection::getConnection();
            $resultMessage = self::normalizeResult($result);

            $statement = $connection->prepare("INSERT INTO game_logs (adversaire, result) VALUES (?, ?)");
            return $statement->execute([$cleanAdversaire, $resultMessage]);
        }

        /**
         * Récupère les parties disputées contre un adversaire précis.
         */
        public static function getGamesByAdversaire($adversaire) {
            $cleanAdversaire = trim((string)$adversaire);
            if ($cleanAdversaire === "") {
                return [];
            }

            $connection = Connection::getConnection();

            $statement = $connection->prepare("SELECT adversaire, result FROM game_logs WHERE adversaire = ?");
            $statement->execute([$cleanAdversaire]);

            return $statement->fetchAll(PDO::FETCH_ASSOC);
        }

        /**
         * Récupère les parties selon leur résultat ("Victoire" ou "Défaite").
         */
        public static function getGamesByResult($result) {
            $connection = Connection::getConnection();
            $resultMessage = self::normalizeResult($result);

            $statement = $connection->prepare("SELECT adversaire, result FROM game_logs WHERE result = ?");
            $statement->execute([$resultMessage]);

            return $statement->fetchAll(PDO::FETCH_ASSOC);
        }

        /**
         * Retourne les statistiques globales des parties enregistrées.
         */
        public static function getStats() {
            return self::fetchStats();
        }

        /**
         * Retourne les statistiques des parties contre un adversaire précis.
         */
        public static function getStatsByAdversaire($adversaire) {
            $cleanAdversaire = trim((string)$adversaire);
            if ($cleanAdversaire === "") {
                return [
                    "adversaire" => "",
                    "total" => 0,
                    "victoires" => 0,
                    "defaites" => 0,
                    "tauxVictoire" => 0.0,
                ];
            }

            return array_merge(
                ["adversaire" => $cleanAdversaire],
                self::fetchStats($cleanAdversaire)
            );
        }

        /**
         * Supprime tout l'historique des parties.
         */
        public static function clearGames() {
            $connection = Connection::getConnection();

            $statement = $connection->prepare("DELETE FROM game_logs");
            return $statement->execute();
        }

        /**
         * Supprime les parties associées à un adversaire donné et retourne le nombre supprimé.
         */
        public static function deleteGamesByAdversaire($adversaire) {
            $cleanAdversaire = trim((string)$adversaire);
            if ($cleanAdversaire === "") {
                return 0;
            }

            $connection = Connection::getConnection();

            $statement = $connection->prepare("DELETE FROM game_logs WHERE adversaire = ?");
            $statement->execute([$cleanAdversaire]);

            return $statement->rowCount();
        }
    }