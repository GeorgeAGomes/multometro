//
//  GroupsViewController.swift
//  Multometro
//
//  Created by George Gomes on 01/10/18.
//  Copyright © 2018 CrowCode. All rights reserved.
//

import UIKit

class GroupsViewController: UIViewController {
    
    lazy var refreshControl: UIRefreshControl = {
        let refreshControl = UIRefreshControl()
        refreshControl.tintColor = .red
        refreshControl.addTarget(self, action: #selector(requestRooms), for: .valueChanged)
        return refreshControl
    }()
    
    @IBOutlet weak var btAddRoom: UIButton! {
        didSet {
            btAddRoom.backgroundColor = .redSystem
            btAddRoom.setTitle(R.string.localizable.createRoom(), for: .normal)
            btAddRoom.roundedCornerColor(radius: 8)
        }
    }
    @IBOutlet weak var tableViewRooms: UITableView! {
        didSet {
            tableViewRooms.dataSource = self
            tableViewRooms.delegate = self
            tableViewRooms.estimatedRowHeight = 180
            tableViewRooms.rowHeight = UITableView.automaticDimension
            tableViewRooms.allowsSelection = true
            tableViewRooms.refreshControl = refreshControl
        }
    }
    
    var rooms: [Room] = [Room]()
    
    override func viewDidLoad() {
        super.viewDidLoad()
        if let navController = navigationController {
            navController.navigationBar.tintColor = .redSystem
            self.navigationController?.navigationBar.backItem?.title = ""
        }
        showLoader()
        requestRooms()
    }
    
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
    }
    
    override func prepare(for segue: UIStoryboardSegue, sender: Any?) {
        if let destinationNavigationController = segue.destination as? UINavigationController {
            if let destinationController = destinationNavigationController.viewControllers.first as? AddNewGroupViewController {
                destinationController.delegate = self
            }
        }
        
        if let destinationController = segue.destination as? DetailViewController {
            destinationController.room = sender as? Room
        }
        
        if let destinationController = segue.destination as? SearchRoomViewController {
            destinationController.delegate = self
        }
    }
    
    @objc func requestRooms() {
        RoomRequester.getAllRooms {[weak self] res in
            guard let self = self else { return }
            
            switch res {
            case .success(let rooms):
                DispatchQueue.main.async {
                    self.rooms = rooms
                    self.tableViewRooms.reloadSections(IndexSet(integer: 0), with: .bottom)
                }
            case .failure(let error):
                self.alertSimpleWarning(title: "Error to get rooms", message: error.localizedDescription, action: nil)
            }
            
            DispatchQueue.main.async {
                self.refreshControl.endRefreshing()
            }
            self.dismissLoader()
        }
    }
    
    @IBAction func didTapAddRoom(_ sender: Any) {
        performSegue(withIdentifier: R.segue.groupsViewController.toAddGroup, sender: nil)
    }
    
    @IBAction func didTapScanQR(_ sender: Any) {
        performSegue(withIdentifier: R.segue.groupsViewController.toScanQR, sender: nil)
    }
}

extension GroupsViewController: RegisterForNewGroup {
    func added(new group: Room) {
        if let index = rooms.firstIndex(where: { $0.id == group.id }) {
            rooms[index] = group
        } else {
            rooms.insert(group, at: 0)
        }
        tableViewRooms.reloadData()
    }
}

extension GroupsViewController: UITableViewDataSource {
    func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        return rooms.count
    }
    
    func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        
        let cell = tableView.dequeueReusableCell(withIdentifier: "groupCell", for: indexPath) as! GroupCell
        let groupToSend = rooms[indexPath.row]
        cell.setUpRoom(group: groupToSend)
        return cell
    }
}

extension GroupsViewController: UITableViewDelegate {
    
    func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
         performSegue(withIdentifier: R.segue.groupsViewController.toRoomDetail, sender: rooms[indexPath.row])
    }
    
}

protocol RegisterForNewGroup: class {
    func added(new group: Room )
}
