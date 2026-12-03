<?php
    require_once("action/Game-Observe.php");

    $action = new GameObserve();
    
    $data = $action->execute();

    echo json_encode($data["result"]);