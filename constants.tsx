
import { RobotConfig, VirtualFile } from './types';

export const hexToRgba = (hex: string): string => {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return `${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} 1.0`;
};

export const generateXacro = (config: RobotConfig): string => {
  const primaryRgba = hexToRgba(config.primaryColor);
  const accentRgba = hexToRgba(config.accentColor);

  return `<?xml version="1.0"?>
<robot xmlns:xacro="http://www.ros.org/wiki/xacro" name="maitre_d_v2">

  <!-- DYNAMIC PARAMS FROM UI SLIDERS -->
  <xacro:property name="base_w" value="${config.baseWidth.toFixed(2)}" />
  <xacro:property name="base_l" value="${config.baseLength.toFixed(2)}" />
  <xacro:property name="base_h" value="${config.baseHeight.toFixed(2)}" />
  <xacro:property name="torso_h" value="${config.torsoHeight.toFixed(2)}" />
  <xacro:property name="tray_r" value="${config.trayRadius.toFixed(2)}" />
  <xacro:property name="wheel_r" value="${config.wheelRadius.toFixed(2)}" />

  <material name="primary_mat"><color rgba="${primaryRgba}"/></material>
  <material name="accent_mat"><color rgba="${accentRgba}"/></material>

  <link name="base_footprint"/>

  <link name="base_link">
    <visual>
      <geometry><box size="\${base_l} \${base_w} \${base_h}"/></geometry>
      <material name="primary_mat"/>
    </visual>
  </link>

  <joint name="base_joint" type="fixed">
    <parent link="base_footprint"/>
    <child link="base_link"/>
    <origin xyz="0 0 \${wheel_r}" rpy="0 0 0"/>
  </joint>

  <!-- GENERATED TRAYS: ${config.trayCount} UNITS -->
  <xacro:macro name="tray_unit" params="idx offset">
    <link name="tray_\${idx}">
      <visual>
        <geometry><cylinder radius="\${tray_r}" length="0.02"/></geometry>
        <material name="accent_mat"/>
      </visual>
    </link>
    <joint name="tray_\${idx}_joint" type="fixed">
      <parent link="base_link"/>
      <child link="tray_\${idx}"/>
      <origin xyz="0.05 0 \${base_h/2 + offset}"/>
    </joint>
  </xacro:macro>

  ${Array.from({ length: config.trayCount }).map((_, i) => {
    const offset = (i + 1) * (config.torsoHeight / (config.trayCount + 1));
    return `<xacro:tray_unit idx="${i}" offset="${offset.toFixed(3)}"/>`;
  }).join('\n  ')}

</robot>`;
};

export const generateLaunchFile = (config: RobotConfig): string => {
  return `import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch_ros.actions import Node
from launch.substitutions import Command

def generate_launch_description():
    # Spawning maitre_d_v2
    # Active Params: trays=${config.trayCount}, torso=${config.torsoHeight}m
    pkg_share = get_package_share_directory('maitre_d_description')
    xacro_path = os.path.join(pkg_share, 'urdf', 'waiter.xacro')

    return LaunchDescription([
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            parameters=[{
                'robot_description': Command(['xacro ', xacro_path]),
                'use_sim_time': True
            }]
        ),
        Node(
            package='gazebo_ros',
            executable='spawn_entity.py',
            arguments=['-topic', 'robot_description', '-entity', 'maitre_d_v2', '-x', '0', '-y', '0'],
            output='screen'
        )
    ])`;
};

export const getVirtualFilesystem = (config: RobotConfig): VirtualFile[] => [
  { name: 'waiter.xacro', content: generateXacro(config), language: 'xml' },
  { name: 'spawn_robot.launch.py', content: generateLaunchFile(config), language: 'python' },
  { name: 'setup_workspace.sh', content: "Building workspace... [Source Synchronized]", language: 'bash' }
];

export const TUTORIAL_STEPS: any[] = [
  {
    id: 'setup',
    title: '1. Init Workspace',
    description: 'Execute setup_workspace.sh to prepare the ROS 2 build environment.',
    fileName: 'setup_workspace.sh',
    language: 'bash'
  },
  {
    id: 'urdf',
    title: '2. Xacro Definition',
    fileName: 'waiter.xacro',
    description: 'The physical blueprint. Simulation rendering is calculated from these tags.',
    language: 'xml'
  },
  {
    id: 'launch',
    title: '3. Simulation Launch',
    fileName: 'spawn_robot.launch.py',
    description: 'Orchestrate the Gazebo entity spawner and state publisher nodes.',
    language: 'python'
  }
];
