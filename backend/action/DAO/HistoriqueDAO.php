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
         * Récupère toutes les parties enregistrées.
         */
        public static function getGames() {
            $connection = Connection::getConnection();

            $statement = $connection->prepare("SELECT id, adversaire, result, created_at FROM game_logs ORDER BY created_at DESC, id DESC");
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
         * Supprime tout l'historique des parties.
         */
        public static function clearGames() {
            $connection = Connection::getConnection();

            $statement = $connection->prepare("DELETE FROM game_logs");
            return $statement->execute();
        }
    }