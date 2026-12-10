import Foundation

struct Room: Codable {
    let id: String
    let name: String
    let rules: [Rule]
    let dueDate: Int
    let createdAt: Date
    let adminID: String
    let adminParticipates: Bool
    let memberIDs: [String]
    let members: [String: MultometroUser]

    var userInRooms: [UserInRoom] {
        return memberIDs.compactMap { membership(for: $0) }
    }

    var admin: UserInRoom? {
        return membership(for: adminID)
    }

    var myUser: UserInRoom? {
        guard let id = AuthManager.getCurrentUserId() else { return nil }
        return membership(for: id)
    }

    private func membership(for id: String) -> UserInRoom? {
        guard let user = members[id] else { return nil }
        let role: UserType = id == adminID ? (adminParticipates ? .ADMINUSER : .ADMIN) : .USER
        return UserInRoom(userType: role, mulltometroUserId: id, mulltometroUser: user)
    }
}
