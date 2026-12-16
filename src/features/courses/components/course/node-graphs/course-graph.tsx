"use client";

import CourseNode from "@/features/courses/components/course/node-graphs/course-node";
import { Course } from "@/shared/types/course/course.interface";
import {
  Background,
  MarkerType,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useCallback, useEffect, useMemo } from "react";

const NODE_TYPES = {
  courseNode: CourseNode,
} as const;

const PRO_OPTIONS = { hideAttribution: true } as const;

const FIT_VIEW_OPTIONS = { padding: 0.2, maxZoom: 0.8, minZoom: 0.5 } as const;

const buildCourseGraph = (course: Course) => {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const nodeIds = new Set<string>();
  const edgeIds = new Set<string>();

  for (const semester of course.semesters) {
    semester.subjects.forEach((subject, subjectIndex) => {
      nodeIds.add(subject.id);
      nodes.push({
        id: subject.id,
        type: "courseNode",
        data: {
          name: subject.name,
          prerequisites: subject.prerequisites.map(
            (prerequisite) => prerequisite.name,
          ),
          semester: semester.number,
        },
        position: {
          x: (semester.number - 1) * 300,
          y: 170 * subjectIndex,
        },
      });
    });
  }

  for (const semester of course.semesters) {
    for (const subject of semester.subjects) {
      for (const prerequisite of subject.prerequisites) {
        const edgeId = `e-${prerequisite.id}-${subject.id}`;
        if (!nodeIds.has(prerequisite.id) || edgeIds.has(edgeId)) {
          continue;
        }

        edgeIds.add(edgeId);
        edges.push({
          id: edgeId,
          source: prerequisite.id,
          target: subject.id,
          type: "smoothstep",
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: "#9aa3b0",
          },
          animated: false,
          style: {
            strokeWidth: 1.6,
            stroke: "#9aa3b0",
            opacity: 0.75,
          },
        });
      }
    }
  }

  return { initialNodes: nodes, initialEdges: edges };
};

const CourseGraph = ({ course }: { course: Course }) => {
  const flow = useMemo(() => buildCourseGraph(course), [course]);
  const [nodes, setNodes, onNodesChange] = useNodesState(flow.initialNodes);
  const [edges, setEdges] = useEdgesState(flow.initialEdges);

  useEffect(() => {
    setNodes(flow.initialNodes);
    setEdges(flow.initialEdges);
  }, [flow, setEdges, setNodes]);

  const handleNodeClick = useCallback(
    (_event: React.MouseEvent, selectedNode: Node) => {
      const connectedSet = new Set<string>();

      setEdges((currentEdges) =>
        currentEdges.map((edge) => {
          if (edge.source === selectedNode.id) {
            connectedSet.add(edge.target);
          } else if (edge.target === selectedNode.id) {
            connectedSet.add(edge.source);
          }

          const isConnectedEdge =
            edge.source === selectedNode.id || edge.target === selectedNode.id;

          return {
            ...edge,
            animated: isConnectedEdge,
            style: {
              stroke: isConnectedEdge ? "#f59e0b" : "#9aa3b0",
              strokeWidth: isConnectedEdge ? 2.4 : 1.6,
              opacity: isConnectedEdge ? 0.95 : 0.75,
            },
          };
        }),
      );

      setNodes((currentNodes) =>
        currentNodes.map((node) => ({
          ...node,
          data: {
            ...node.data,
            isClicked: node.id === selectedNode.id,
            isSelected: connectedSet.has(node.id),
            hasActiveSelection: true,
          },
        })),
      );
    },
    [setEdges, setNodes],
  );

  const handlePaneClick = useCallback(() => {
    setEdges((currentEdges) =>
      currentEdges.map((edge) => ({
        ...edge,
        animated: false,
        style: {
          strokeWidth: 1.6,
          stroke: "#9aa3b0",
          opacity: 0.75,
        },
      })),
    );
    setNodes((currentNodes) =>
      currentNodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isSelected: false,
          isClicked: false,
          hasActiveSelection: false,
        },
      })),
    );
  }, [setEdges, setNodes]);

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        proOptions={PRO_OPTIONS}
        onNodesChange={onNodesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={handlePaneClick}
        nodeTypes={NODE_TYPES}
        minZoom={0.2}
        maxZoom={1}
        fitView
        fitViewOptions={FIT_VIEW_OPTIONS}
      >
        <Background gap={24} size={1.8} color="#94a3b866" />
      </ReactFlow>
    </div>
  );
};

export default CourseGraph;
