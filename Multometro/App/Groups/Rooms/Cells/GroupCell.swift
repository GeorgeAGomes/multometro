//
//  GroupCell.swift
//  Multometro
//
//  Created by George Gomes on 20/10/18.
//  Copyright © 2018 CrowCode. All rights reserved.
//

import UIKit

class GroupCell: UITableViewCell {
    
    @IBOutlet weak var backGroundView: UIView! {
        didSet {
            backGroundView.roundedCornerColor(radius: 15)
        }
    }
    @IBOutlet weak var lbNameRoom: UILabel!
    @IBOutlet weak var lbNumberOfUsers: UILabel!
    
    @IBOutlet weak var lbIsAdmin: UILabel!
    
    override func awakeFromNib() {
        self.selectionStyle = .none
    }
    
    func setUpRoom(group: Room) {
        
        lbNameRoom.text = group.name.decode()
        let participants = group.userInRooms.filter { $0.userType != .ADMIN }
        lbNumberOfUsers.text = String(participants.count)
        lbIsAdmin.text = group.myUser?.userType.rawValue
    }

}
