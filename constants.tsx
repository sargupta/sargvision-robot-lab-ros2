
import { Step, RobotConfig } from './types';

export const hexToRgba = (hex: string): string => {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return `${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} 1.0`;
};

export const generateXacro = (config: RobotConfig): string => {
  const primaryRgba = hexToRgba(config.primaryColor);
  const secondaryRgba = hexToRgba(config.secondaryColor);
  const accentRgba = hexToRgba(config.accentColor);

  return `<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="heavy_research_rover">

  <!-- DYNAMIC PROPERTIES -->
  <xacro:property name="ch_w" value="${config.chassisWidth}" />
  <xacro:property name="ch_l" value="${config.chassisLength}" />
  <xacro:property name="ch_h" value="${config.chassisHeight}" />
  <xacro:property name="w_rad" value="${config.wheelRadius}" />
  <xacro:property name="w_wid" value="${config.wheelWidth}" />
  <xacro:property name="m_h" value="${config.mastHeight}" />
  <xacro:property name="m_w" value="${config.mastWidth}" />

  <!-- MATERIALS -->
  <material name="primary_mat"><color rgba="${primaryRgba}"/></material>
  <material name="secondary_mat"><color rgba="${secondaryRgba}"/></material>
  <material name="accent_mat"><color rgba="${accentRgba}"/></material>
  <material name="black"><color rgba="0.1 0.1 0.1 1.0"/></material>

  <!-- BASE -->
  <link name="base_link"/>

  <link name="chassis">
    <visual>
      <geometry><box size="\${ch_l} \${ch_w} \${ch_h}"/></geometry>
      <material name="primary_mat"/>
    </visual>
    <collision>
      <geometry><box size="\${ch_l} \${ch_w} \${ch_h}"/></geometry>
    </collision>
    <inertial>
      <mass value="15.0"/>
      <inertia ixx="0.5" ixy="0" ixz="0" iyy="0.5" iyz="0" izz="0.5"/>
    </inertial>
  </link>

  <joint name="chassis_joint" type="fixed">
    <parent link="base_link"/>
    <child link="chassis"/>
    <origin xyz="0 0 \${w_rad}" rpy="0 0 0"/>
  </joint>

  <!-- WHEEL MACRO -->
  <xacro:macro name="heavy_wheel" params="prefix x_pos y_pos">
    <link name="\${prefix}_wheel">
      <visual>
        <origin rpy="\${pi/2} 0 0" xyz="0 0 0"/>
        <geometry><cylinder radius="\${w_rad}" length="\${w_wid}"/></geometry>
        <material name="black"/>
      </visual>
    </link>
    <joint name="\${prefix}_wheel_joint" type="continuous">
      <parent link="chassis"/>
      <child link="\${prefix}_wheel"/>
      <origin xyz="\${x_pos} \${y_pos} 0" rpy="0 0 0"/>
      <axis xyz="0 1 0"/>
    </joint>
  </xacro:macro>

  <!-- 4-WHEEL DRIVE CONFIG -->
  <xacro:heavy_wheel prefix="fl" x_pos="\${ch_l/2 - 0.1}" y_pos="\${ch_w/2 + w_wid/2}"/>
  <xacro:heavy_wheel prefix="fr" x_pos="\${ch_l/2 - 0.1}" y_pos="\${-ch_w/2 - w_wid/2}"/>
  <xacro:heavy_wheel prefix="rl" x_pos="\${-ch_l/2 + 0.1}" y_pos="\${ch_w/2 + w_wid/2}"/>
  <xacro:heavy_wheel prefix="rr" x_pos="\${-ch_l/2 + 0.1}" y_pos="\${-ch_w/2 - w_wid/2}"/>

  <!-- 2-STAGE MAST -->
  <link name="mast_base">
    <visual>
      <geometry><box size="\${m_w} \${m_w} \${m_h/2}"/></geometry>
      <material name="secondary_mat"/>
    </visual>
  </link>
  <joint name="mast_base_joint" type="fixed">
    <parent link="chassis"/>
    <child link="mast_base"/>
    <origin xyz="\${ch_l/2 - 0.1} 0 \${ch_h/2 + m_h/4}"/>
  </joint>

  <link name="mast_upper">
    <visual>
      <geometry><box size="\${m_w*0.7} \${m_w*0.7} \${m_h/2}"/></geometry>
      <material name="accent_mat"/>
    </visual>
  </link>
  <joint name="mast_extension" type="prismatic">
    <parent link="mast_base"/>
    <child link="mast_upper"/>
    <origin xyz="0 0 \${m_h/2}"/>
    <axis xyz="0 0 1"/>
    <limit lower="0" upper="\${m_h/4}" effort="10" velocity="1"/>
  </joint>

  <!-- 3D LIDAR SENSOR -->
  <link name="lidar_link">
    <visual>
      <geometry><cylinder radius="0.05" length="0.04"/></geometry>
      <material name="black"/>
    </visual>
  </link>
  <joint name="lidar_joint" type="${config.lidarRotation ? 'continuous' : 'fixed'}">
    <parent link="mast_upper"/>
    <child link="lidar_link"/>
    <origin xyz="0 0 \${m_h/4 + 0.02}"/>
    <axis xyz="0 0 1"/>
  </joint>

  <!-- CAMERA MODULE -->
  <link name="camera_link">
    <visual>
      <geometry><box size="0.02 0.08 0.03"/></geometry>
      <material name="secondary_mat"/>
    </visual>
  </link>
  <joint name="camera_joint" type="fixed">
    <parent link="chassis"/>
    <child link="camera_link"/>
    <origin xyz="\${ch_l/2 + 0.01} 0 0" rpy="0 0 0"/>
  </joint>

  <!-- GAZEBO PLUGINS -->
  <gazebo>
    <plugin name="skid_steer_drive" filename="libgazebo_ros_diff_drive.so">
      <num_wheel_pairs>2</num_wheel_pairs>
      <left_joint>fl_wheel_joint</left_joint>
      <right_joint>fr_wheel_joint</right_joint>
      <left_joint>rl_wheel_joint</left_joint>
      <right_joint>rr_wheel_joint</right_joint>
      <wheel_separation>\${ch_w + w_wid}</wheel_separation>
      <wheel_diameter>\${2*w_rad}</wheel_diameter>
      <publish_odom>true</publish_odom>
    </plugin>
  </gazebo>

</robot>`;
};

export const TUTORIAL_STEPS: Step[] = [
  {
    id: 'setup',
    title: '1. Heavy-Duty Workspace',
    description: 'Set up a high-performance ROS 2 workspace designed for complex robot descriptions and multisensor data streams.',
    command: 'mkdir -p ~/heavy_rover_ws/src && cd ~/heavy_rover_ws/src',
    language: 'bash'
  },
  {
    id: 'package',
    title: '2. Modular Package Structure',
    description: 'Create a specialized robot description package with full support for URDF, Xacro, and custom Gazebo sensor plugins.',
    command: 'ros2 pkg create --build-type ament_python heavy_rover_description --dependencies rclpy robot_state_publisher xacro gazebo_ros sensor_msgs',
    language: 'bash'
  },
  {
    id: 'urdf',
    title: '3. Multi-Link Xacro Synthesis',
    fileName: 'heavy_rover.urdf.xacro',
    description: 'Define the complex kinematic chains of your rover. This model includes a prismatic extension mast, 4-wheel drive logic, and integrated Lidar/Camera frame transforms.',
    code: '', // Dynamic
    language: 'xml'
  },
  {
    id: 'launch',
    title: '4. Multi-Node Launch Orchestration',
    fileName: 'spawn_heavy_rover.launch.py',
    description: 'Launch the Gazebo environment, process the Xacro into URDF, publish the robot state, and spawn the complex multi-link entity simultaneously.',
    code: `import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import IncludeLaunchDescription, LogInfo, DeclareLaunchArgument
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import Command, LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    pkg_share = get_package_share_directory('heavy_rover_description')
    pkg_gazebo_ros = get_package_share_directory('gazebo_ros')
    
    xacro_file = os.path.join(pkg_share, 'urdf', 'heavy_rover.urdf.xacro')
    
    return LaunchDescription([
        LogInfo(msg="Deploying Heavy Research Rover v2..."),
        
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            parameters=[{'robot_description': Command(['xacro ', xacro_file])}]
        ),
        
        IncludeLaunchDescription(
            PythonLaunchDescriptionSource(
                os.path.join(pkg_gazebo_ros, 'launch', 'gazebo.launch.py')
            )
        ),
        
        Node(
            package='gazebo_ros',
            executable='spawn_entity.py',
            arguments=['-topic', 'robot_description', '-entity', 'heavy_rover'],
            output='screen'
        )
    ])`,
    language: 'python'
  },
  {
    id: 'build',
    title: '5. Build & Dynamic Simulation',
    description: 'Compile and launch. Your robot now supports 4WD movement and interactive sensor data visualization via the Gazebo transport layer.',
    command: 'cd ~/heavy_rover_ws && colcon build && . install/setup.bash && ros2 launch heavy_rover_description spawn_heavy_rover.launch.py',
    language: 'bash'
  }
];
