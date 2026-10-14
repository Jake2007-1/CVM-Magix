<?php
    require_once("action/CommonAction.php");

    class LogoutAction extends CommonAction {

        public function __construct() {
            parent::__construct(CommonAction::$VISIBILITY_MEMBER);
        }

        protected function executeAction() {
            $result = "Ok";

             $data = [
                "key" => $_SESSION["key"] ?? ""
                ];
            
            $result = parent::callAPI("signout", $data);

            if($result == "SIGNED_OUT"){
                $_SESSION["key"] = "";
                session_destroy();
            }


            return compact("result");
        }
    }