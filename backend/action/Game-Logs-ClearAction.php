<?php
    require_once("action/CommonAction.php");
    require_once("action/DAO/HistoriqueDAO.php");

    class GameLogsClearAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            try {
                $cleared = HistoriqueDAO::clearGames();
                $result = ["success" => (bool)$cleared];
            } catch (Exception $e) {
                $result = ["error" => "Erreur lors de la suppression des game logs"];
            }

            return compact("result");
        }
    }
