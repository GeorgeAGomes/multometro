import FirebaseFirestore
import Foundation

enum RoomRequester {
    static func addRoom(name: String, rules: [Rule], dueDate: Int, adminParticipates: Bool,
                        completion: @escaping (Response<Room>) -> Void) {
        guard let admin = AuthManager.currentUser else {
            return completion(.failure(BackendError.signedOut))
        }
        let name = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !name.isEmpty else { return completion(.failure(BackendError.invalidGroup)) }

        let reference = Firestore.firestore().collection("rooms").document()
        let room = Room(id: reference.documentID, name: name, rules: rules, dueDate: dueDate,
                        createdAt: Date(), adminID: admin.id, adminParticipates: adminParticipates,
                        memberIDs: [admin.id], members: [admin.id: admin])
        do {
            try reference.setData(from: room) { error in
                if let error = error { return completion(.failure(error)) }
                completion(.success(room))
            }
        } catch {
            completion(.failure(error))
        }
    }

    static func getAllRooms(completion: @escaping (Response<[Room]>) -> Void) {
        guard let id = AuthManager.getCurrentUserId() else {
            return completion(.failure(BackendError.signedOut))
        }
        Firestore.firestore().collection("rooms").whereField("memberIDs", arrayContains: id)
            .getDocuments { snapshot, error in
                if let error = error { return completion(.failure(error)) }
                guard let snapshot = snapshot else {
                    return completion(.failure(BackendError.incompleteResponse))
                }
                do {
                    let rooms = try snapshot.documents.map { try $0.data(as: Room.self) }
                    completion(.success(rooms.sorted { $0.createdAt > $1.createdAt }))
                } catch {
                    completion(.failure(error))
                }
            }
    }

    static func enterRoom(roomId: String, completion: @escaping (Response<Room>) -> Void) {
        guard let user = AuthManager.currentUser else {
            return completion(.failure(BackendError.signedOut))
        }
        guard roomId.range(of: "^[A-Za-z0-9]{20}$", options: .regularExpression) != nil else {
            return completion(.failure(BackendError.invalidGroup))
        }

        let reference = Firestore.firestore().collection("rooms").document(roomId)
        do {
            let profile = try Firestore.Encoder().encode(user)
            reference.updateData([
                "memberIDs": FieldValue.arrayUnion([user.id]),
                FieldPath(["members", user.id]): profile
            ]) { error in
                if let error = error { return completion(.failure(error)) }
                reference.getDocument { snapshot, error in
                    if let error = error { return completion(.failure(error)) }
                    guard let snapshot = snapshot else {
                        return completion(.failure(BackendError.incompleteResponse))
                    }
                    do {
                        completion(.success(try snapshot.data(as: Room.self)))
                    } catch {
                        completion(.failure(error))
                    }
                }
            }
        } catch {
            completion(.failure(error))
        }
    }
}
