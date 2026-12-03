<?php
    require_once("action/CommonAction.php");
    require_once("action/DAO/HistoriqueDAO.php");

    class GameActionAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $data = [];
            $data["key"] = $_SESSION["key"]; 
            $data["type"] = $_POST["type"];
            if ($_POST["type"] === "PLAY"){
                $data["uid"] = $_POST["uid"];
            } 
            elseif($_POST["type"] === "ATTACK"){
                $data["uid"] = $_POST["uid"];
                $data["targetuid"] = $_POST["targetuid"];
            }

            
            $result = parent::callAPI("games/action", $data);

            if (is_object($result) && isset($result->opponent) && is_object($result->opponent) && !empty($result->opponent->username)) {
                $opponentUsername = trim((string)$result->opponent->username);
                if ($opponentUsername !== "") {
                    $_SESSION["current_opponent"] = $opponentUsername;
                }
            }

            $gameResultToSave = null;
            if ($result === "LAST_GAME_WON" || $result === "LAST_GAME_LOST") {
                $gameResultToSave = $result;
            } elseif (
                $data["type"] === "SURRENDER" &&
                !in_array($result, ["INVALID_KEY", "UNAUTHORIZED", "GAME_NOT_FOUND", "TOO_MANY_ACTIONS"], true)
            ) {
                $gameResultToSave = "LAST_GAME_LOST";
            }

            if ($gameResultToSave !== null && !empty($_SESSION["current_opponent"])) {
                $opponentToSave = $_SESSION["current_opponent"];
                unset($_SESSION["current_opponent"]);

                try {
                    HistoriqueDAO::addGame($opponentToSave, $gameResultToSave);
                } catch (Throwable $e) {
                    error_log("Erreur lors de l'enregistrement de l'historique : " . $e->getMessage());
                }
            }

            return compact("result");
        }
    }
