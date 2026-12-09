// Unit4.CollectionsLib: the classes of the Israeli CS curriculum (Bagrut 899381), in C#.
// Same operations and names as the course library: Node<T>, Queue<T>, Stack<T>, BinNode<T>.
// It is compiled together with every program, so `using Unit4.CollectionsLib;` works as in class.
using System;

namespace Unit4.CollectionsLib
{
    public class Node<T>
    {
        private T value;
        private Node<T> next;

        public Node(T value) { this.value = value; this.next = null; }
        public Node(T value, Node<T> next) { this.value = value; this.next = next; }

        public T GetValue() { return this.value; }
        public Node<T> GetNext() { return this.next; }
        public bool HasNext() { return this.next != null; }
        public void SetValue(T value) { this.value = value; }
        public void SetNext(Node<T> next) { this.next = next; }

        public override string ToString() { return this.value + " --> " + (this.next == null ? "null" : this.next.ToString()); }
    }

    public class Queue<T>
    {
        private Node<T> first;
        private Node<T> last;

        public Queue() { this.first = null; this.last = null; }

        public void Insert(T x)
        {
            Node<T> temp = new Node<T>(x);
            if (this.first == null) this.first = temp;
            else this.last.SetNext(temp);
            this.last = temp;
        }

        public T Remove()
        {
            if (this.first == null) throw new InvalidOperationException("Remove() on an empty queue");
            T x = this.first.GetValue();
            this.first = this.first.GetNext();
            if (this.first == null) this.last = null;
            return x;
        }

        public T Head()
        {
            if (this.first == null) throw new InvalidOperationException("Head() on an empty queue");
            return this.first.GetValue();
        }

        public bool IsEmpty() { return this.first == null; }

        public override string ToString()
        {
            string s = "[";
            for (Node<T> p = this.first; p != null; p = p.GetNext())
                s += p.GetValue() + (p.HasNext() ? "," : "");
            return s + "]";
        }
    }

    public class Stack<T>
    {
        private Node<T> head;

        public Stack() { this.head = null; }

        public void Push(T x) { this.head = new Node<T>(x, this.head); }

        public T Pop()
        {
            if (this.head == null) throw new InvalidOperationException("Pop() on an empty stack");
            T x = this.head.GetValue();
            this.head = this.head.GetNext();
            return x;
        }

        public T Top()
        {
            if (this.head == null) throw new InvalidOperationException("Top() on an empty stack");
            return this.head.GetValue();
        }

        public bool IsEmpty() { return this.head == null; }

        public override string ToString()
        {
            string s = "[";
            for (Node<T> p = this.head; p != null; p = p.GetNext())
                s += p.GetValue() + (p.HasNext() ? "," : "");
            return s + "]";
        }
    }

    public class BinNode<T>
    {
        private BinNode<T> left;
        private T value;
        private BinNode<T> right;

        public BinNode(T value) { this.left = null; this.value = value; this.right = null; }
        public BinNode(BinNode<T> left, T value, BinNode<T> right) { this.left = left; this.value = value; this.right = right; }

        public T GetValue() { return this.value; }
        public BinNode<T> GetLeft() { return this.left; }
        public BinNode<T> GetRight() { return this.right; }
        public bool HasLeft() { return this.left != null; }
        public bool HasRight() { return this.right != null; }
        public void SetValue(T value) { this.value = value; }
        public void SetLeft(BinNode<T> left) { this.left = left; }
        public void SetRight(BinNode<T> right) { this.right = right; }

        public override string ToString() { return "(" + this.left + " " + this.value + " " + this.right + ")"; }
    }
}
