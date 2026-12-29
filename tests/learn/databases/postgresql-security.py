assert login_bad("asha' --", "x") == ("asha",) and login_good("asha' --", "x") is None and login_good("asha", "secret") == ("asha",)
