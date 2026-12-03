<?php
    require_once("action/CommonAction.php");
    require_once("action/DAO/HistoriqueDAO.php");

    class GameStateAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        private function extractOpponentUsername($result) {
            if (!is_object($result) || !isset($result->opponent) || !is_object($result->opponent)) {
                return null;
            }
            if (empty($result->opponent->username)) {
                return null;
            }

            $username = trim((string)$result->opponent->username);
            return $username !== "" ? $username : null;
        }

        protected function executeAction() {
            $data = [];
            $data["key"] = $_SESSION["key"];
            $currentOpponent = $_SESSION["current_opponent"] ?? null;
            session_write_close();

            $result = parent::callAPI("games/state", $data);

            $opponentUsername = $this->extractOpponentUsername($result);
            if ($opponentUsername !== null) {
                if ($opponentUsername !== $currentOpponent) {
                    session_start();
                    $_SESSION["current_opponent"] = $opponentUsername;
                    session_write_close();
                }
            } elseif ($result === "LAST_GAME_WON" || $result === "LAST_GAME_LOST") {
                session_start();
                $opponentToSave = !empty($_SESSION["current_opponent"]) ? $_SESSION["current_opponent"] : null;
                if ($opponentToSave !== null) {
                    unset($_SESSION["current_opponent"]);
                }
                session_write_close();

                if ($opponentToSave !== null) {
                    try {
                        HistoriqueDAO::addGame($opponentToSave, $result);
                    } catch (Throwable $e) {
                        error_log("Erreur lors de l'enregistrement de l'historique : " . $e->getMessage());
                    }
                }
            }

            return compact("result");
        }
    }