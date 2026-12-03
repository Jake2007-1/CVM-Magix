<?php
    require_once("action/Game-Logs-ClearAction.php");

    $action = new GameLogsClearAction();
    $data = $action->execute();

    echo json_encode($data["result"]);
