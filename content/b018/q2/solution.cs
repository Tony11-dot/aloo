using System;
using Unit4.CollectionsLib;

public class Program
{
    public static bool IsSimilar(Queue<int> q1, Queue<int> q2)
    {
        int n = Size(q1);
        for (int i = 0; i < n; i++)                      // q1 as it is, then after 1, 2, ..., n - 1 moves
        {
            if (IsIdentical(q1, q2)) return true;
            q1.Insert(q1.Remove());                      // a move from the start to the end
        }
        return false;
    }

    // ---- Given: do not change anything below this line ----

    // The number of items in q; q is left as it was (given, as on the Bagrut)
    public static int Size(Queue<int> q)
    {
        Queue<int> temp = new Queue<int>();
        int n = 0;
        while (!q.IsEmpty()) { temp.Insert(q.Remove()); n++; }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return n;
    }

    // Part 1 (given): true if q1 and q2 are identical; both queues are kept
    public static bool IsIdentical(Queue<int> q1, Queue<int> q2)
    {
        int n = Size(q1);
        if (n != Size(q2)) return false;
        bool same = true;
        for (int i = 0; i < n; i++)                          // a full turn of both queues leaves them as they were
        {
            int a = q1.Remove(), b = q2.Remove();
            if (a != b) same = false;
            q1.Insert(a);
            q2.Insert(b);
        }
        return same;
    }

    // Do not change Main: it reads the test, calls your method and prints the result.
    public static void Main()
    {
        Queue<int> q1 = TestIO.ReadQueue();
        Queue<int> q2 = TestIO.ReadQueue();
        Console.Write(TestIO.Show(IsSimilar(q1, q2)));
    }
}

// Reads the test's input and writes values the way the examples show them.
static class TestIO
{
    static string[] words;
    static int pos;

    public static int ReadInt()
    {
        if (words == null) words = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        return int.Parse(words[pos++]);
    }

    // n, then the n values of the chain from its first node (n = 0 is an empty chain: null)
    public static Node<int> ReadChain()
    {
        int n = ReadInt();
        Node<int> first = null, last = null;
        for (int i = 0; i < n; i++)
        {
            Node<int> node = new Node<int>(ReadInt());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    // n, then the n values of the queue from its head to its tail
    public static Queue<int> ReadQueue()
    {
        int n = ReadInt();
        Queue<int> q = new Queue<int>();
        for (int i = 0; i < n; i++) q.Insert(ReadInt());
        return q;
    }

    public static string Show(bool b) { return b ? "true" : "false"; }

    // 4 -> 9 -> 1 -> null
    public static string Show(Node<int> lst)
    {
        System.Text.StringBuilder s = new System.Text.StringBuilder();
        for (int i = 0; lst != null; i++, lst = lst.GetNext())
        {
            if (i == 100000) return s + "... (the chain never ends: is there a cycle?)";
            s.Append(lst.GetValue()).Append(" -> ");
        }
        return s.Append("null").ToString();
    }

    // [5, 11, 6] from the head to the tail; the queue is left as it was
    public static string Show(Queue<int> q)
    {
        Queue<int> temp = new Queue<int>();
        System.Text.StringBuilder s = new System.Text.StringBuilder("[");
        while (!q.IsEmpty())
        {
            int x = q.Remove();
            if (!temp.IsEmpty()) s.Append(", ");
            s.Append(x);
            temp.Insert(x);
        }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return s.Append("]").ToString();
    }
}
