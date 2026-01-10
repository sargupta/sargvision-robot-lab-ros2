#!/usr/bin/env python3
"""
Maître D' Robot Spawn Launch File
Spawns the autonomous waiter robot in Gazebo and starts necessary nodes
"""

from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration, PathJoinSubstitution
from launch_ros.actions import Node
from launch_ros.substitutions import FindPackageShare
import os
from ament_index_python.packages import get_package_share_directory


def generate_launch_description():
    """Generate launch description for Maître D' robot"""
    
    # Package name
    pkg_name = 'waiter_robot'
    
    # Get package directory
    pkg_share = FindPackageShare(pkg_name).find(pkg_name)
    
    # Path to URDF/Xacro file
    urdf_file = os.path.join(pkg_share, 'urdf', 'waiter.xacro')
    
    # Declare launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='true')
    use_rviz = LaunchConfiguration('use_rviz', default='false')
    robot_name = LaunchConfiguration('robot_name', default='maitre_d')
    
    # Process xacro to get URDF
    robot_description_command = [
        'xacro ', urdf_file,
        ' robot_name:=', robot_name
    ]
    
    # Robot State Publisher - publishes TF transforms
    robot_state_publisher = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        output='screen',
        parameters=[{
            'use_sim_time': use_sim_time,
            'robot_description': robot_description_command
        }]
    )
    
    # Joint State Publisher - publishes joint states
    joint_state_publisher = Node(
        package='joint_state_publisher',
        executable='joint_state_publisher',
        name='joint_state_publisher',
        output='screen',
        parameters=[{'use_sim_time': use_sim_time}]
    )
    
    # Gazebo server (headless simulation)
    gazebo_server = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('gazebo_ros'),
                'launch',
                'gzserver.launch.py'
            ])
        ]),
        launch_arguments={'verbose': 'true'}.items()
    )
    
    # Gazebo client (GUI)
    gazebo_client = IncludeLaunchDescription(
        PythonLaunchDescriptionSource([
            PathJoinSubstitution([
                FindPackageShare('gazebo_ros'),
                'launch',
                'gzclient.launch.py'
            ])
        ])
    )
    
    # Spawn robot in Gazebo
    spawn_robot = Node(
        package='gazebo_ros',
        executable='spawn_entity.py',
        name='spawn_maitre_d',
        output='screen',
        arguments=[
            '-entity', robot_name,
            '-topic', '/robot_description',
            '-x', '0.0',
            '-y', '0.0',
            '-z', '0.1'
        ],
        parameters=[{'use_sim_time': use_sim_time}]
    )
    
    # RViz (optional visualization)
    rviz = Node(
        package='rviz2',
        executable='rviz2',
        name='rviz2',
        output='screen',
        condition=IfCondition(use_rviz),
        parameters=[{'use_sim_time': use_sim_time}]
    )
    
    # Launch arguments
    declare_use_sim_time = DeclareLaunchArgument(
        'use_sim_time',
        default_value='true',
        description='Use simulation time'
    )
    
    declare_use_rviz = DeclareLaunchArgument(
        'use_rviz',
        default_value='false',
        description='Launch RViz for visualization'
    )
    
    declare_robot_name = DeclareLaunchArgument(
        'robot_name',
        default_value='maitre_d',
        description='Name of the robot'
    )
    
    # Create and return launch description
    return LaunchDescription([
        # Arguments
        declare_use_sim_time,
        declare_use_rviz,
        declare_robot_name,
        
        # Nodes
        robot_state_publisher,
        joint_state_publisher,
        gazebo_server,
        gazebo_client,
        spawn_robot,
        rviz,
        
        # ROS Bridge
        Node(
            package='rosbridge_server',
            executable='rosbridge_websocket',
            name='rosbridge_websocket',
            output='screen'
        )
    ])