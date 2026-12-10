enum UserType: String, Codable {
    case ADMIN
    case ADMINUSER = "ADMIN/USER"
    case USER
}

struct UserInRoom {
    let userType: UserType
    let mulltometroUserId: String
    let mulltometroUser: MultometroUser
}
