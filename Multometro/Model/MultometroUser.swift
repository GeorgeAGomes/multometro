import FirebaseAuth

struct MultometroUser: Codable {
    let id: String
    let userName: String
    let photoURL: String?
    let firstTime: Bool

    init(firebaseUser: FirebaseAuth.User) {
        id = firebaseUser.uid
        userName = firebaseUser.displayName ?? "Participante"
        photoURL = firebaseUser.photoURL?.absoluteString
        firstTime = firebaseUser.displayName == nil
    }
}
