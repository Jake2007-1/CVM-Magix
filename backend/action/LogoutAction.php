<?php
    require_once("action/CommonAction.php");

    class LogoutAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_PUBLIC);
        }

        protected function executeAction() {
            $result = "Ok";
            
            $result = parent::callAPI("signout", $_SESSION["key"]);

            if($result == "SIGNED_OUT"){
                $_SESSION["key"] = "";
            }


            return compact("result");
        }
    }