from flask import Flask, render_template, request, session, jsonify
import json, os, random

app = Flask(__name__)
app.secret_key = "bau_cua_fix_money"

DATA = "data"
USERS = f"{DATA}/users.json"
LEADER = f"{DATA}/leaderboard.json"

animals = ["bau","cua","tom","ca","ga","nai"]
emoji = {
    "bau":"🍐","cua":"🦀","tom":"🦐",
    "ca":"🐟","ga":"🐓","nai":"🦌"
}

def load(path, default):
    if not os.path.exists(path):
        with open(path,"w",encoding="utf-8") as f:
            json.dump(default,f,indent=2)
    return json.load(open(path,encoding="utf-8"))

def save(path,data):
    json.dump(data,open(path,"w",encoding="utf-8"),indent=2)

@app.route("/")
def index():
    users = load(USERS,{})
    leader = load(LEADER,{})
    return render_template(
        "index.html",
        emoji=emoji,
        leaderboard=leader,
        players=list(users.keys())
    )

@app.route("/set-user", methods=["POST"])
def set_user():
    users = load(USERS,{})
    name = request.json.get("name","").strip()

    if not name:
        return jsonify({"error":"Tên không hợp lệ"})

    if name not in users:
        users[name] = {"money":1000,"lixi_left":4}
        save(USERS,users)

    session["user"] = name

    return jsonify({
        "name": name,
        "money": users[name]["money"],
        "lixi_left": users[name]["lixi_left"]
    })

@app.route("/logout", methods=["POST"])
def logout():
    session.pop("user",None)
    return jsonify({"ok":True})

@app.route("/play", methods=["POST"])
def play():
    if "user" not in session:
        return jsonify({"error":"Chưa chọn người chơi"})

    users = load(USERS,{})
    leader = load(LEADER,{})
    p = session["user"]

    bets = request.json
    total = sum(bets.values())

    if total == 0:
        return jsonify({"error":"Phải đặt cược"})
    if total % 100 != 0:
        return jsonify({"error":"Cược phải là bội số 100"})
    if users[p]["money"] < total:
        return jsonify({"error":"Không đủ tiền"})

    users[p]["money"] -= total
    result = random.choices(animals,k=3)

    win = 0
    for r in result:
        win += bets[r]
        users[p]["money"] += bets[r]

    leader[p] = users[p]["money"]
    save(USERS,users)
    save(LEADER,leader)

    return jsonify({
        "result":result,
        "money":users[p]["money"],
        "win":win,
        "total":total,
        "leaderboard":leader
    })

@app.route("/lixi", methods=["POST"])
def lixi():
    if "user" not in session:
        return jsonify({"error":"Chưa chọn người chơi"})

    users = load(USERS,{})
    leader = load(LEADER,{})
    p = session["user"]

    if users[p]["lixi_left"] <= 0:
        return jsonify({"error":"Hết lượt lì xì"})

    money = random.randint(1,10)*10
    users[p]["money"] += money
    users[p]["lixi_left"] -= 1

    leader[p] = users[p]["money"]
    save(USERS,users)
    save(LEADER,leader)

    return jsonify({
        "money":users[p]["money"],
        "lixi":money,
        "left":users[p]["lixi_left"],
        "leaderboard":leader
    })

if __name__ == "__main__":
    app.run(debug=True)
