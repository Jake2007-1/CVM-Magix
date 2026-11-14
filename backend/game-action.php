<?php
    require_once("action/Game-ActionAction.php");

    $action = new GameActionAction();
    
    $data = $action->execute();

    echo json_encode($data["result"]);