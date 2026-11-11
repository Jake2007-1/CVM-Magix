<?php
    require_once("action/CommonAction.php");
    require_once("action/DAO/ChatDAO.php");

    class LobbyAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $result = $_SESSION["key"] ?? null;
            return compact("result");
        }
    }